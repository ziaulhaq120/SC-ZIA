const axios = require('axios')

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    return m.reply(
      `Format:\n` +
      `${usedPrefix}${command} <judul video>\n\n` +
      `Contoh:\n` +
      `${usedPrefix}${command} bergek`
    )
  }

  m.reply('wait...')

  try {
    const apiUrl =
      `https://api.privatezia.biz.id/api/downloader/ytplaymp4?query=${encodeURIComponent(text)}`

    const res = await axios.get(apiUrl)
    const data = res.data?.result

    if (!res.data?.status || !data?.downloadUrl) {
      throw 'Video tidak ditemukan'
    }

    const caption =
      `🎬 ${data.title}\n\n` +
      `⏱ Durasi: ${data.duration}s\n` +
      `🎞 Quality: ${data.quality}\n` +
      `🔗 ${data.videoUrl}`

    await conn.sendMessage(
      global.idch,
      {
        video: { url: data.downloadUrl },
        mimetype: 'video/mp4',
        caption
      }
    )

    m.reply('✅ Video berhasil dikirim ke channel')

  } catch (e) {
    console.error(e)
    m.reply('❌ Gagal mengirim video ke channel')
  }
}

handler.help = ['playvidch <query>']
handler.tags = ['downloader']
handler.command = /^playvidch$/i
handler.rowner = true

module.exports = handler