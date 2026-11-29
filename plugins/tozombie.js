const uploadImage = require('../lib/uploadImage')
const fetch = require('node-fetch')

let handler = async (m, { conn, usedPrefix, command }) => {
  let q = m.quoted ? m.quoted : m
  let mime = (q.msg || q).mimetype || q.mediaType || ''
  if (/image/g.test(mime) && !/webp/g.test(mime)) {
    await conn.reply(m.chat, '⏳ Sedang membuat gambar zombie...', m)
    try {
      const img = await q.download?.()
      let out = await uploadImage(img)
      let old = new Date()
      let res = await fetch(`https://api.betabotz.eu.org/api/maker/jadizombie?url=${out}&apikey=Btz-zia`)
      let json = await res.json()

      if (!json.status || !json.result) throw json

      let buff = await fetch(json.result).then(res => res.buffer())
      await conn.sendMessage(m.chat, {
        image: buff,
        caption: `🧟‍♂️ *Zombie berhasil dibuat!* (${new Date() - old} ms)`
      }, { quoted: m })
    } catch (e) {
      console.log(e)
      m.reply('❌ Terjadi kesalahan saat memproses gambar zombie.')
    }
  } else {
    m.reply(`Kirim gambar dengan caption *${usedPrefix + command}* atau tag gambar yang sudah dikirim.`)
  }
}

handler.help = ['tozombie']
handler.command = ['tozombie']
handler.tags = ['maker']
handler.premium = false
handler.limit = 5

module.exports = handler