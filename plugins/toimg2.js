const sharp = require('sharp')

let handler = async (m, { conn }) => {
  if (!m.quoted) return m.reply('Reply stikernya.')

  let q = m.quoted
  let mime = (q.msg || q).mimetype || ''

  if (!/webp/.test(mime))
    return m.reply('Itu bukan sticker.')

  try {
    let media = await q.download?.()
    if (!media) return m.reply('Gagal download sticker.')

    let image = await sharp(media)
      .png()
      .toBuffer()

    await conn.sendMessage(m.chat, {
      image,
      caption: '✅ Sticker jadi gambar'
    }, { quoted: m })

  } catch (e) {
    console.log(e)
    m.reply('Gagal convert sticker.')
  }
}

handler.help = ['toimg2']
handler.tags = ['tools']
handler.command = /^toimg2$/i

module.exports = handler