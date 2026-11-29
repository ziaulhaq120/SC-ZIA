let fetch = require('node-fetch');
let uploader = require('../lib/uploadImage');

let handler = async (m, { conn, command, usedPrefix }) => {
  let q = m.quoted ? m.quoted : m
  let mime = (q.msg || q).mimetype || q.mediaType || '' 
  if (/image/g.test(mime) && !/webp/g.test(mime)) {
    let buffer = await q.download()
    await m.reply(wait)
    try {
      let media = await uploader(buffer)
      let res = await (await fetch(`https://api.betabotz.eu.org/api/tools/nsfw-detect?url=${encodeURIComponent(media)}&apikey=Btz-zia`)).json()

      if (res.status) {
        let { labelName, labelId, confidence } = res.result
        let capt = `乂 *N S F W  D E T E C T O R*\n\n`
        capt += `◦ *Label Name* : ${labelName}\n`
        capt += `◦ *Label Id* : ${labelId}\n`
        capt += `◦ *Confidence* : ${confidence}\n`
        m.reply(capt)
      } else {
        m.reply(`⚠️ Tidak dapat mendeteksi NSFW pada gambar ini.`)
      }

    } catch (err) {
      console.error(err)
      throw `❌ Terjadi kesalahan, coba lagi nanti.`
    }
  } else {
    throw `📌 *Reply gambar* dengan perintah: ${usedPrefix + command}`
  }
}

handler.help = ['nsfwdetector','nsfwdetect']
handler.tags = ['tools']
handler.command = /^(nsfwdetector|nsfwdetect)$/i
handler.limit = true
handler.group = true

module.exports = handler