let handler = async (m, { conn }) => {
  const wibu = [
    "https://files.catbox.moe/j7xh7x.mp3",
    "https://files.catbox.moe/ekqvhg.mp3"
  ]
  
  const url = wibu[Math.floor(Math.random() * wibu.length)]

  await conn.sendMessage(m.chat, {
    audio: { url },
    mimetype: 'audio/mpeg',
    ptt: false
  }, { quoted: m })
}

handler.customPrefix = /^(wibu|Wibu|dasar wibu)$/i
handler.command = new RegExp()

module.exports = handler