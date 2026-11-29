const fs = require('fs')
const path = require('path')

let handler = async (m, { conn, text }) => {
  if (!text) throw 'Silakan kirim gambar dengan caption .bcchimage <teks pesan>'
  
  if (!m.quoted || !m.quoted.mtype || !m.quoted.mtype.includes('image')) {
    throw 'Reply gambar yang ingin dikirim ke channel!'
  }

  try {
    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

    // Download gambar dari quoted message
    let media = await m.quoted.download()
    const buffer = Buffer.from(media)

    // Kirim ke channel
    await conn.sendMessage(global.idch, {
      image: buffer,
      caption: text
    })

    await conn.sendMessage(m.chat, { 
      text: '✅ Gambar berhasil dikirim ke channel!' 
    }, { quoted: m })

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })

  } catch (e) {
    console.error(e)
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
    throw 'Gagal mengirim gambar ke channel!'
  }
}

handler.help = ['bcchimage <teks>']
handler.tags = ['owner']
handler.command = /^(bcchimage|bcchimg)$/i
handler.owner = true
handler.group = false

module.exports = handler