const fetch = require('node-fetch')

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    throw `Masukkan pertanyaan atau perintah!\n\n*Contoh:* ${usedPrefix + command} siapa presiden Indonesia?`
  }

  await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

  try {
    const url = `https://api.privatezia.biz.id/api/ai/ai-ask?query=${encodeURIComponent(text)}&model=Claude%203.5%20Sonnet`
    const res = await fetch(url, { headers: { Accept: 'application/json' } })
    const data = await res.json()

    if (!data.status || !data.result) {
      throw new Error('Respon API tidak valid.')
    }

    const response = `🤖 *Claude 3.5 Sonnet*\n\n${data.result}`
    await conn.sendMessage(m.chat, { text: response })
    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })

  } catch (e) {
    console.log('[CLOUDE ERROR]', e)
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
    throw '❌ Gagal mengambil respon dari Claude. Coba lagi nanti.'
  }
}

handler.help = ['cloude', 'claude']
handler.tags = ['ai']
handler.command = /^cloude$/i
handler.limit = true

module.exports = handler