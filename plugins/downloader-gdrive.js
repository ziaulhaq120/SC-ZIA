const axios = require('axios')

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text && !m.quoted)
    return m.reply(`📎 Contoh penggunaan:\n${usedPrefix + command} https://drive.google.com/file/d/.../view?usp=sharing`)

  let url = text || m.quoted?.text
  if (!/drive\.google\.com\/file\/d\//.test(url))
    return m.reply('❌ Link tidak valid! Hanya link Google Drive yang didukung.')

  await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

  try {
    const api = `https://api.betabotz.eu.org/api/download/gdrive?url=${encodeURIComponent(url)}&apikey=Btz-pes`
    const { data } = await axios.get(api)

    if (!data.status || !data.result?.data) {
      await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
      return m.reply('Gagal mengambil data dari Google Drive.')
    }

    const file = data.result
    const caption = `
📂 *Google Drive Downloader*
────────────────────
📄 *Nama:* ${file.fileName}
📏 *Ukuran:* ${file.fileSize}
🧩 *Tipe:* ${file.mimetype}

⬇️ *Sedang mengirim file...*
`.trim()

    await conn.sendMessage(m.chat, { text: caption }, { quoted: m })

    await conn.sendMessage(m.chat, {
      document: { url: file.data },
      fileName: file.fileName,
      mimetype: file.mimetype,
      caption: '✅ Hasilnya'
    }, { quoted: m })

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })

  } catch (err) {
    console.error(err)
    await conn.sendMessage(m.chat, { react: { text: '⚠️', key: m.key } })
    m.reply('❌ Terjadi kesalahan saat memproses link Google Drive.')
  }
}

handler.help = ['gdrive']
handler.tags = ['downloader']
handler.command = ['gdrive']
handler.limit = true

module.exports = handler