let handler = async (m, { conn }) => {
  let who
  if (m.mentionedJid && m.mentionedJid.length > 0) {
    who = m.mentionedJid[0]
  } else {
    who = m.sender
  }

  let isOwner = global.owner && global.owner.map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net').includes(who)

  let persen = isOwner ? 0 : Math.floor(Math.random() * (100 - 97 + 1)) + 97

  let txt = `🌑 *CEK DARK SYSTEM*\n
👤 Target: *@${who.split('@')[0]}*
⚫ Tingkat Kegelapan: *${persen}%*`

  await conn.sendMessage(m.chat, { text: txt, mentions: [who] }, { quoted: m })
}

handler.help = ['darksystem @user']
handler.tags = ['fun']
handler.command = /^darksystem$/i

module.exports = handler