const uploadImage = require('../lib/uploadImage')
const axios = require('axios')

let handler = async (m, { conn, usedPrefix, command }) => {
  let q = m.quoted ? m.quoted : m
  let mime = (q.msg || q).mimetype || q.mediaType || ''

  if (/image/g.test(mime) && !/webp/g.test(mime)) {
    await m.reply('⏳ Sedang mengubah ke gaya Ghibli...')
    try {
      const img = await q.download?.()
      let out = await uploadImage(img)
      let old = new Date()

      let { data } = await axios.get(
        `https://api.betabotz.eu.org/api/maker/jadighibili?url=${out}&apikey=Btz-zia`,
        { responseType: 'arraybuffer' }
      )

      await conn.sendMessage(
        m.chat,
        { image: data, caption: `🎨 *Ghibli Style*\n⏱️ *Speed:* ${new Date() - old} ms` },
        { quoted: m }
      )
    } catch (e) {
      console.error(e)
      m.reply('❌ Terjadi kesalahan saat memproses gambar Ghibli.')
    }
  } else {
    m.reply(`Kirim gambar dengan caption *${usedPrefix + command}* atau tag gambar yang sudah dikirim`)
  }
}

handler.help = ['toghibli']
handler.command = ['toghibli']
handler.tags = ['maker']
handler.premium = false
handler.limit = 5

module.exports = handler