const fetch = require('node-fetch');

let handler = async (m, { conn, text, command }) => {
  try {
    // Prompt default jika kosong
    let prompt = text ? text.trim().split(/\s+/).join('&') : 'sexy&girl&with&big&naked&breats'
    let url = `https://image.pollinations.ai/prompt/${prompt}?nologo=true`

    let res = await fetch(url)
    if (!res.ok) throw 'Gagal mengambil gambar dari API.'

    let buffer = await res.buffer()

    conn.sendFile(m.chat, buffer, 'pollinations.jpg', `✅ Hasil prompt:\n*${text || 'NSFW image'}*`, m)
  } catch (e) {
    console.error(e)
    m.reply('❌ Gagal mengambil gambar dari Pollinations API.')
  }
}

handler.help = ['pollinations <prompt>']
handler.tags = ['ai', 'nsfw']
handler.command = /^pollinations$/i
handler.premium = true // Aktifkan untuk pengguna premium saja
handler.limit = true   // Kurangi limit agar tidak disalahgunakan

module.exports = handler