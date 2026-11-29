const axios = require('axios')

let handler = async (m, { conn }) => {
  try {
    const { data } = await axios.get('https://api.privatezia.biz.id/api/stats')

    if (!data?.status) return m.reply('Gagal mengambil data statistik.')

    const total = data.total
    const totalRequest = data.totalRequest

    const sorted = Object.entries(totalRequest)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)

    let teks = `📊 *Statistik Penggunaan API*\n\n`
    teks += `🔢 *Total Request:* ${total.toLocaleString()}\n\n`
    teks += `🔥 *10 Endpoint Terpopuler:*\n\n`
    sorted.forEach(([endpoint, count], i) => {
      teks += `${i + 1}. \`${endpoint}\`\n   📈 ${count.toLocaleString()}x\n`
    })

    await conn.sendMessage(m.chat, { text: teks.trim() }, { quoted: m })

  } catch (e) {
    console.error(e)
    m.reply('Terjadi kesalahan saat mengambil statistik.')
  }
}

handler.command = ['stats']
handler.help = ['stats']
handler.tags = ['info']

module.exports = handler