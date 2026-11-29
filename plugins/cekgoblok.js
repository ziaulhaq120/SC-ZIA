let handler = async (m, { conn, text }) => {
  let who

  if (m.mentionedJid && m.mentionedJid.length > 0) {
    who = m.mentionedJid[0]
  } else {
    who = m.sender
  }

  let isOwner = global.owner && global.owner.includes(who.replace(/[^0-9]/g, '') + '@s.whatsapp.net')

  let persen = isOwner ? 0 : Math.floor(Math.random() * (1000 - 100 + 1)) + 100 // 100 - 1000

  let name = await conn.getName(who)

  let result = `🧠 *CEK GOBLOK*\n\n👤 Target: *@${who.split('@')[0]}*\n\n📊 Tingkat Goblok: *${persen}%*`

  await conn.sendMessage(m.chat, { text: result, mentions: [who] }, { quoted: m })
}

handler.help = ['cekgoblok @tag']
handler.tags = ['fun']
handler.command = /^cekgoblok$/i

module.exports = handler