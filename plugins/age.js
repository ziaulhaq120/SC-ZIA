const axios = require('axios')
const uploadImage = require('../lib/uploadImage')

let handler = async (m, { conn }) => {
  try {
    // Ambil gambar dari pesan
    let q = m.quoted ? m.quoted : m
    let mime = (q.msg || q).mimetype || ''
    if (!mime) return m.reply('📸 Kirim atau reply gambar dengan caption *.age*')

    // React tanda proses
    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

    // Upload gambar
    let media = await q.download()
    let imgUrl = await uploadImage(media)

    // Fetch ke API Betabotz
    let api = `https://api.betabotz.eu.org/api/search/agedetect?url=${encodeURIComponent(imgUrl)}&apikey=Btz-pes`
    let { data } = await axios.get(api)

    if (!data?.result) throw new Error('⚠️ Gagal mendeteksi wajah.')

    let res = data.result
    let caption = `
🧠 *Age Detection Result*
──────────────────
👤 *Age:* ${res.age}
🚹 *Gender:* ${res.gender}
😊 *Expression:* ${res.expression}
🔵 *Face Shape:* ${res.faceShape}
📊 *Score:* ${res.score}
──────────────────
📷 _Deteksi berdasarkan foto yang kamu kirim._
`.trim()

    // Kirim hasil deteksi
    await conn.sendMessage(
      m.chat,
      { image: media, caption },
      { quoted: m }
    )

    // React selesai
    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })

  } catch (e) {
    console.error(e)
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
    m.reply('⚠️ Terjadi kesalahan saat mendeteksi usia atau wajah.')
  }
}

handler.help = ['agedetect', 'age']
handler.tags = ['tools']
handler.command = /^(agedetect|age)$/i
handler.limit = 5
handler.premium = false
handler.register = true

module.exports = handler