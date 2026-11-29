const fetch = require('node-fetch')

const BASE = 'https://y2mate.skin'
const UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'
const HEADERS = {
  'accept': 'application/json',
  'content-type': 'application/json',
  'origin': BASE,
  'referer': BASE + '/',
  'user-agent': UA
}

const VIDEO_ID_RE = /(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([a-zA-Z0-9_-]{11})/

function extractId(url) {
  const m = String(url || '').match(VIDEO_ID_RE)
  return m ? m[1] : null
}

const sleep = ms => new Promise(r => setTimeout(r, ms))

async function getClipInfo(url) {
  const res = await fetch(`${BASE}/api/clip`, {
    method: 'POST',
    headers: HEADERS,
    body: JSON.stringify({ link: url })
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  if (!data.ok || !data.clip) throw new Error('Gagal mengambil info video')
  return data
}

async function startConvert(videoId, quality) {
  const res = await fetch(`${BASE}/api/start`, {
    method: 'POST',
    headers: HEADERS,
    body: JSON.stringify({ id: videoId, quality })
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  if (!data.ok || !data.status_url) throw new Error('Gagal membuat task convert')
  return data
}

async function pollStatus(statusUrl, fallbackUrl, maxPollS = 600, intervalMs = 1000) {
  const startedAt = Date.now()
  let fallbackRetries = 0
  
  while (Date.now() - startedAt < maxPollS * 1000) {
    await sleep(intervalMs)
    let data
    
    try {
      const res = await fetch(statusUrl, { headers: { 'accept': 'application/json', 'user-agent': UA } })
      data = await res.json()
    } catch (e) {
      if (fallbackUrl && fallbackRetries < 2) {
        fallbackRetries++
        try {
          const res = await fetch(fallbackUrl, { headers: { 'accept': 'application/json', 'user-agent': UA } })
          data = await res.json()
        } catch {}
      }
      if (!data) continue
    }

    const result = data?.result
    if (!result) continue

    if (result.status === 'done' && result.output?.url) {
      return result.output.url
    }
    
    if (result.status === 'error' || result.error) {
      throw new Error(result.error || 'Konversi gagal')
    }
  }
  throw new Error('Timeout menunggu konversi selesai')
}

let handler = async (m, { conn, text }) => {
  if (!text) return conn.sendMessage(m.chat, { text: 'Masukkan link YouTube!\n\nContoh:\n.ytv https://youtube.com/watch?v=xxxx' }, { quoted: m })

  const videoId = extractId(text)
  if (!videoId) return conn.sendMessage(m.chat, { text: 'Link YouTube tidak valid!' }, { quoted: m })

  const cleanUrl = `https://youtube.com/watch?v=${videoId}`
  
  // Pilih kualitas 720p (bisa diganti ke 360p jika server lambat)
  const quality = '720p'

  await conn.sendMessage(m.chat, { text: '⏳ Sedang memproses video YouTube...' }, { quoted: m })

  let videoResult = null
  let errorMessages = []

  try {
    // 1. Ambil info judul & thumbnail
    const info = await getClipInfo(cleanUrl)
    
    // 2. Cari kualitas yang sesuai di response API
    const videoFormat = info.mp4.find(v => v.quality === quality) || info.mp4[1] // Fallback ke 720p
    
    if (!videoFormat) throw new Error(`Kualitas ${quality} tidak tersedia di API.`)

    // 3. Minta server menyiapkan video (convert)
    const startRes = await startConvert(videoId, videoFormat.quality)
    
    // 4. Polling sampai link video siap
    const downloadUrl = await pollStatus(
      startRes.status_url,
      startRes.status_url_fallback,
      startRes.max_poll_s || 600,
      startRes.poll_interval_ms || 1000
    )

    // 5. Download videonya ke dalam bentuk Buffer
    const videoRes = await fetch(downloadUrl)
    if (!videoRes.ok) throw new Error(`HTTP ${videoRes.status}`)
    
    const arrayBuffer = await videoRes.arrayBuffer()
    const videoBuffer = Buffer.from(arrayBuffer)

    videoResult = {
      title: info.clip.title,
      buffer: videoBuffer,
      duration: info.clip.duration ? `${info.clip.duration} detik` : '-',
      quality: videoFormat.quality,
      sizeMB: (videoBuffer.length / (1024 * 1024)).toFixed(2),
      thumbnail: info.clip.thumb?.url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      videoUrl: cleanUrl
    }
  } catch (e) {
    errorMessages.push(`y2mate error: ${e.message}`)
  }

  if (!videoResult) {
    let errorText = `❌ *Gagal mendownload video*\n\nLink: ${text}\n\n*Error details:*\n${errorMessages.join('\n')}`
    return conn.sendMessage(m.chat, { text: errorText }, { quoted: m })
  }

  const caption = `🎬 *${videoResult.title}*\n\n⏱️ *Durasi:* ${videoResult.duration}\n🎥 *Quality:* ${videoResult.quality}\n📊 *Ukuran:* ${videoResult.sizeMB} MB\n📺 *Sumber:* YouTube\n🔗 *Link:* ${videoResult.videoUrl}`

  try {
    await conn.sendMessage(m.chat, { image: { url: videoResult.thumbnail }, caption: caption }, { quoted: m })

    // Kirim video, kalau gagal kirim sebagai dokumen
    try {
      await conn.sendMessage(m.chat, {
        video: videoResult.buffer,
        mimetype: 'video/mp4',
        fileName: `${videoResult.title}.mp4`
      }, { quoted: m })
    } catch (errSend) {
      await conn.sendMessage(m.chat, {
        document: videoResult.buffer,
        mimetype: 'video/mp4',
        fileName: `${videoResult.title}.mp4`,
        caption: '📁 *Dikirim sebagai dokumen karena format video tidak didukung WhatsApp*'
      }, { quoted: m })
    }
  } catch (downloadError) {
    await conn.sendMessage(m.chat, { text: `❌ Gagal mengirim video: ${downloadError.message}\n\nCoba link yang lain.` }, { quoted: m })
  }
}

handler.help = ['ytv <url>', 'ytmp4 <url>']
handler.tags = ['downloader']
handler.command = /^yt(v|mp4|video)$/i
handler.limit = 5
handler.register = true

module.exports = handler