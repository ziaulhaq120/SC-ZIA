const axios = require('axios')

const handler = async (m, { text, conn }) => {
  if (!text) return m.reply('Masukkan judul lagu yang ingin dicari.\nContoh: .spotify duka')

  try {
    await conn.sendMessage(m.chat, { react: { text: '🔎', key: m.key } })

    const url = `https://api.privatezia.biz.id/api/downloader/playspotify?query=${encodeURIComponent(text)}`
    const { data } = await axios.get(url)

    if (!data.status || !data.result) return m.reply('❌ Lagu tidak ditemukan.')

    const { title, artist, duration, thumbnail, downloadUrl, spotifyUrl } = data.result
    const durasiMenit = Math.floor(duration / 60)
    const durasiDetik = duration % 60
    const durasi = `${durasiMenit}:${durasiDetik.toString().padStart(2, '0')}`

    const caption = `🎧 *Judul:* ${title}\n👤 *Artis:* ${artist}\n⏳ *Durasi:* ${durasi}\n🔗 *Spotify:* ${spotifyUrl}`

    await conn.sendMessage(m.chat, { image: { url: thumbnail }, caption }, { quoted: m })
    await conn.sendMessage(m.chat, {
      audio: { url: downloadUrl },
      mimetype: 'audio/mpeg',
      ptt: false
    }, { quoted: m })

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })

  } catch (e) {
    console.error(e)
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
    m.reply('❌ Gagal memproses lagu. Coba lagi nanti.')
  }
}

handler.command = /^spotify2$/i
handler.tags = ['downloader']
handler.help = ['spotify <judul lagu>']

module.exports = handler