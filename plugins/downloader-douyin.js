const axios = require('axios')

let handler = async (m, { conn, text }) => {
  if (!text) throw `Masukkan URL video Douyin!\n\nContoh:\n.douyin https://v.douyin.com/if894Bb/`

  try {
    const api = `https://api.betabotz.eu.org/api/download/douyin?url=${encodeURIComponent(text)}&apikey=Btz-pes`
    const res = await axios.get(api)
    const data = res.data

    if (!data?.status || !data?.result) {
      throw `❌ Gagal mengambil data dari API.`
    }

    const result = data.result
    const video = Array.isArray(result.video) ? result.video[0] : result.video
    const audio = Array.isArray(result.audio) ? result.audio[0] : result.audio

    const caption = `
🎬 *Douyin Downloader*
────────────────────
📜 *Judul:* ${result.title || '-'}
🎵 *Audio:* ${result.title_audio || '-'}
`.trim()

    if (video) {
      await conn.sendFile(m.chat, video, 'douyin.mp4', caption, m)
    } else {
      await m.reply('⚠️ Tidak ada video yang ditemukan.')
    }

    if (audio) {
      await conn.sendFile(
        m.chat,
        audio,
        'douyin.m4a', // 🔹 ubah ke format .m4a
        '',
        m,
        false,
        { mimetype: 'audio/m4a' } // 🔹 pastikan mime-type m4a
      )
    } else {
      await m.reply('⚠️ Tidak ada audio yang ditemukan.')
    }

  } catch (e) {
    console.error(e)
    await m.reply(`❌ Terjadi kesalahan: ${e.response?.status || e.message}`)
  }
}

handler.help = ['douyin <url>']
handler.tags = ['downloader']
handler.command = /^douyin$/i

module.exports = handler