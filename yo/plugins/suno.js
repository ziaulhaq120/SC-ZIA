const axios = require('axios')

let handler = async (m, { conn, text, command, usedPrefix }) => {
  if (!text) {
    return m.reply(
      `Format salah\n\n` +
      `${usedPrefix}${command} <prompt>|<style>|<title>|<instrumental>\n\n` +
      `Contoh:\n` +
      `${usedPrefix}${command} lagu galau ditinggal|pop|Galau Malam|false`
    )
  }

  let [prompt, style, title, instrumental] = text.split('|')

  if (!prompt) return m.reply('Prompt wajib diisi')

  style = style || ''
  title = title || 'Suno AI'
  instrumental = instrumental === 'true' ? 'true' : 'false'

  await conn.sendMessage(m.chat, {
    react: { text: '⏳', key: m.key }
  })

  try {
    const createUrl =
      `https://api.sawit.biz.id/api/suno/create` +
      `?prompt=${encodeURIComponent(prompt)}` +
      `&style=${encodeURIComponent(style)}` +
      `&title=${encodeURIComponent(title)}` +
      `&instrumental=${instrumental}`

    const create = await axios.get(createUrl)
    const id = create.data?.id || create.data?.result?.id

    if (!id) throw 'Gagal membuat lagu'

    await conn.reply(
      m.chat,
      `🎵 *Suno AI*\n\n` +
      `Judul: ${title}\n` +
      `Style: ${style || '-'}\n` +
      `Instrumental: ${instrumental}\n\n` +
      `⏳ Sedang diproses...\n` +
      `Ketik:\n${usedPrefix}sunoresult ${id}`,
      m
    )

    await conn.sendMessage(m.chat, {
      react: { text: '✅', key: m.key }
    })

  } catch (e) {
    console.error(e)
    m.reply('❌ Error saat membuat lagu')
  }
}

handler.help = ['suno <prompt>|<style>|<title>|<instrumental>']
handler.tags = ['ai', 'music']
handler.command = /^suno$/i
handler.limit = 3

module.exports = handler