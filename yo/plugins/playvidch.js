const yts = require('yt-search')
const axios = require('axios')

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    return m.reply(
      `Format:\n` +
      `${usedPrefix}${command} <judul / url video>\n\n` +
      `Contoh:\n` +
      `${usedPrefix}${command} bergek`
    )
  }

  await m.reply('wait...')

  try {
    let video
    if (/youtube\.com|youtu\.be/i.test(text)) {
      const id = text.includes('youtu.be/')
        ? text.split('youtu.be/')[1].split('?')[0]
        : text.split('v=')[1].split('&')[0]
      video = await yts({ videoId: id })
    } else {
      const searchRes = await yts(text)
      if (!searchRes?.videos?.length) throw new Error('Video tidak ditemukan')
      video = searchRes.videos[0]
    }

    const videoUrl = video.url
    const headers = { 'Content-Type': 'application/json' }

    const { data: infoRes } = await axios.post(
      'https://ytdl.ziaul.biz.id/api/info',
      { url: videoUrl },
      { headers, timeout: 30000 }
    )

    if (!infoRes?.success || !infoRes?.video?.key) {
      throw new Error(infoRes?.message || 'Gagal mendapatkan info video')
    }

    const dlKey = infoRes.video.key
    const formats = Array.isArray(infoRes.video.formats) ? infoRes.video.formats : []
    const bestFmt = formats.find((f) => f && f.url && Number(f.quality) === 360) || formats.find((f) => f && f.url)
    const quality = String(bestFmt?.quality || 360)

    const { data: dlRes } = await axios.post(
      'https://ytdl.ziaul.biz.id/api/download',
      { key: dlKey, quality, downloadType: 'video' },
      { headers, timeout: 30000 }
    )

    const downloadUrl = dlRes?.url || dlRes?.result?.url || dlRes?.downloadUrl || bestFmt?.url
    if (!downloadUrl) {
      throw new Error(dlRes?.message || 'Link download video tidak ditemukan')
    }

    const title = infoRes.video.title || video.title || 'Video'
    const duration = infoRes.video.duration ?? video.seconds ?? 0
    const targetChat = global.idch || m.chat

    const caption =
      `🎬 ${title}\n\n` +
      `⏱ Durasi: ${duration}s\n` +
      `🎞 Quality: ${quality}p\n` +
      `🔗 ${videoUrl}`

    await conn.sendMessage(
      targetChat,
      {
        video: { url: downloadUrl },
        mimetype: 'video/mp4',
        caption
      }
    )

    await m.reply('✅ Video berhasil dikirim ke channel')
  } catch (e) {
    console.error('PlayVidCh Error:', e)
    await m.reply(`❌ Gagal mengirim video ke channel\n\`\`\`${e.message || e}\`\`\``)
  }
}

handler.help = ['playvidch <query>']
handler.tags = ['downloader']
handler.command = /^playvidch$/i
handler.rowner = true

module.exports = handler
