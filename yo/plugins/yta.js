const axios = require('axios')

const UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Mobile Safari/537.36'
const VIDEO_ID_RE = /(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([a-zA-Z0-9_-]{11})/

function extractId(url) {
  const m = String(url || '').match(VIDEO_ID_RE)
  return m ? m[1] : null
}

function sanitizeFilename(name) {
  return String(name || 'YouTube Audio')
    .replace(/[\\/:*?"<>|]+/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120) || 'YouTube Audio'
}

async function getVideoInfo(videoUrl) {
  const { data } = await axios.post(
    'https://ytdl.ziaul.biz.id/api/info',
    { url: videoUrl },
    {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json, text/plain, */*',
        'User-Agent': UA
      },
      timeout: 25000
    }
  )

  if (!data?.success || !data?.video?.key) {
    throw new Error(data?.message || 'Gagal mengambil data info video')
  }

  return data.video
}

async function getAudioDownload(key, quality = '128') {
  const { data } = await axios.post(
    'https://ytdl.ziaul.biz.id/api/download',
    {
      key,
      quality: String(quality),
      downloadType: 'audio'
    },
    {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json, text/plain, */*',
        'User-Agent': UA
      },
      timeout: 30000
    }
  )

  if (!data?.success || !data?.url) {
    throw new Error(data?.message || 'Gagal mengambil link download audio')
  }

  return data.url
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    return conn.sendMessage(
      m.chat,
      { text: `Masukkan link YouTube!\n\nContoh:\n${usedPrefix + command} https://youtube.com/watch?v=xxxx` },
      { quoted: m }
    )
  }

  const videoId = extractId(text)
  if (!videoId) {
    return conn.sendMessage(m.chat, { text: 'Link YouTube tidak valid!' }, { quoted: m })
  }

  const cleanUrl = `https://youtube.com/watch?v=${videoId}`
  await conn.sendMessage(m.chat, { text: '⏳ Sedang memproses audio YouTube...' }, { quoted: m })

  try {
    const video = await getVideoInfo(cleanUrl)
    const downloadUrl = await getAudioDownload(video.key, '128')

    const audioRes = await axios.get(downloadUrl, {
      responseType: 'arraybuffer',
      timeout: 60000,
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
      headers: {
        'User-Agent': UA
      }
    })

    const audioBuffer = Buffer.from(audioRes.data)
    if (audioBuffer.length < 100) {
      throw new Error('File audio kosong atau rusak')
    }

    const title = video.title || 'YouTube Audio'
    const safeTitle = sanitizeFilename(title)
    const duration = video.durationLabel || (video.duration ? `${video.duration}s` : 'Unknown')
    const thumbnail = video.thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`

    const caption =
      `🎵 *${title}*\n\n` +
      `⏱️ *Durasi:* ${duration}\n` +
      `🎧 *Quality:* 128kbps\n` +
      `📺 *Sumber:* YouTube\n` +
      `🔗 *Link:* ${cleanUrl}`

    await conn.sendMessage(m.chat, { image: { url: thumbnail }, caption }, { quoted: m })
    await conn.sendMessage(
      m.chat,
      { audio: audioBuffer, mimetype: 'audio/mpeg', fileName: `${safeTitle}.mp3` },
      { quoted: m }
    )
    await conn.sendMessage(
      m.chat,
      { document: audioBuffer, mimetype: 'audio/mpeg', fileName: `${safeTitle}.mp3` },
      { quoted: m }
    )
  } catch (e) {
    console.error('[YTA ERROR]', e)
    let errMsg = e.message
    if (e.code) errMsg = `[${e.code}] ${e.message}`
    if (e.response) {
      const respBody = typeof e.response.data === 'string'
        ? e.response.data.slice(0, 300)
        : JSON.stringify(e.response.data)
      errMsg = `HTTP ${e.response.status}: ${respBody}`
    }

    await conn.sendMessage(m.chat, { text: `❌ Gagal download audio:\n${errMsg}` }, { quoted: m })
  }
}

handler.help = ['yta <url>', 'ytmp3 <url>']
handler.tags = ['downloader']
handler.command = /^yt(a|mp3|audio)$/i
handler.limit = 5
handler.register = true

module.exports = handler