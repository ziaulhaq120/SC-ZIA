let handler = async (m, { conn }) => {
  const baka = [
    "https://files.catbox.moe/vu9yhd.mp3",
    "https://files.catbox.moe/wt319e.mp3"
  ]
  
  const url = baka[Math.floor(Math.random() * baka.length)]

  await conn.sendMessage(m.chat, {
    audio: { url },
    mimetype: 'audio/mpeg',
    ptt: false
  }, { quoted: m })
}

handler.customPrefix = /^(Baka|baka)$/i
handler.command = new RegExp()

module.exports = handler