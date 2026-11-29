const axios = require('axios')

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) return m.reply(`🚩 Contoh penggunaan:\n${usedPrefix + command} malam yang indah`)

  try {
    await conn.sendMessage(m.chat, { react: { text: '🎼', key: m.key } })

    const apiUrl = `https://api.privatezia.biz.id/api/ai/texttomusic?prompt=${encodeURIComponent(text)}`
    const { data } = await axios.get(apiUrl)

    if (!data.status || !data.result?.url) {
      throw new Error('Gagal mendapatkan file audio.')
    }

    const { url, prompt, tags } = data.result

    const caption = `🎶 *Text to Music AI*\n\n📄 *Prompt:* ${prompt}\n🏷️ *Tags:* ${tags}`

    await conn.sendMessage(m.chat, {
      audio: { url },
      mimetype: 'audio/mpeg',
      fileName: 'text-to-music.mp3',
      ptt: false
    }, { quoted: m })

    await conn.sendMessage(m.chat, {
      text: caption
    }, { quoted: m })

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
  } catch (err) {
    console.error(err)
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
    m.reply('❌ Gagal membuat musik. Coba lagi nanti atau gunakan prompt berbeda.')
  }
}

handler.help = ['texttomusic <prompt>']
handler.command = /^texttomusic$/i
handler.tags = ['ai', 'tools']

module.exports = handler