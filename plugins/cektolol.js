let handler = async (m, { conn }) => {
  let who

  if (m.mentionedJid && m.mentionedJid.length > 0) {
    who = m.mentionedJid[0]
  } else {
    who = m.sender
  }

  let isOwner = global.owner && global.owner.map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net').includes(who)

  let persen = isOwner ? 0 : Math.floor(Math.random() * (100 - 95 + 1)) + 95

  let result = `🤡 *CEK TOL0L*\n\n👤 Target: *@${who.split('@')[0]}*\n\n📊 Tingkat Ketololan: *${persen}%*`

  await conn.sendMessage(m.chat, { text: result, mentions: [who] }, { quoted: m })
}

handler.help = ['cektolol @user']
handler.tags = ['fun']
handler.command = /^cektolol$/i

module.exports = handler