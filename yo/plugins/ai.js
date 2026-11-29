const axios = require('axios')

const API_URL = 'https://api.siputzx.my.id/api/ai/gptoss120b'

let handler = async (m, { conn, usedPrefix, command, text }) => {
  if (!text) throw `Silakan masukkan pertanyaan.\n\nContoh: ${usedPrefix + command} Apa itu AI?`

  try {
    await conn.sendMessage(m.chat, { react: { text: '💬', key: m.key } })

    const { data } = await axios.get(API_URL, {
      params: { prompt: text },
      headers: {
        'accept': 'application/json',
        'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'
      },
      timeout: 60000
    })

    if (!data?.status || !data?.data?.response) {
      throw new Error(data?.message || 'Response API tidak valid')
    }

    await conn.sendMessage(
      m.chat,
      { text: data.data.response },
      { quoted: m }
    )

    await conn.sendMessage(m.chat, { react: { text: '🔥', key: m.key } })
  } catch (e) {
    console.error('[AI ERROR]', e)
    await conn.sendMessage(m.chat, { react: { text: '❎', key: m.key } })
    m.reply(`❌ Gagal mendapatkan jawaban: ${e.message || e}`)
  }
}

handler.help = ['ai <teks>', 'ai']
handler.tags = ['ai']
handler.command = /^(ai)$/i

module.exports = handler