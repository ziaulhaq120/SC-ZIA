const fetch = require('node-fetch')

function bar(p) {
  let total = 10
  let filled = Math.floor(p / 10)
  return '█'.repeat(filled) + '░'.repeat(total - filled) + ' ' + p + '%'
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  text = text
    ? text
    : m.quoted?.text || m.quoted?.caption || m.quoted?.description || ''

  if (!text) throw `Example: ${usedPrefix + command} halo`

  let load = null
  try { load = await conn.sendMessage(m.chat, { text: bar(1) }, { quoted: m }) } catch (_) {}

  const edit = async (p) => {
    if (!load?.key) return
    try { await conn.sendMessage(m.chat, { text: bar(p), edit: load.key }) } catch (_) {}
  }

  try {
    await edit(15)
    const url = `https://brat.siputzx.my.id/image?text=${encodeURIComponent(text.slice(0, 150))}&background=%23ffffff&color=%23000000&emojiStyle=apple`
    await edit(35)
    const res = await fetch(url)
    await edit(60)
    const buffer = await res.buffer()
    await edit(85)
    await conn.sendImageAsSticker(
      m.chat,
      buffer,
      m,
      { packname: global.packname, author: global.author }
    )
    await edit(100)
  } catch (e) {
    console.error(e)
    m.reply('gagal membuat brat')
  }
}

handler.help = ['brat <text>']
handler.tags = ['sticker']
handler.command = /^brat$/i
handler.limit = true

module.exports = handler
