let handler = async (m, { conn }) => {
  const baka = [
    "https://files.catbox.moe/xvk345"
  ]
  
  const url = baka[Math.floor(Math.random() * baka.length)]

  await conn.sendMessage(m.chat, {
    audio: { url },
    mimetype: 'audio/mpeg',
    ptt: false
  }, { quoted: m })
}

handler.customPrefix = /^(Sayang|sayang)$/i
handler.command = new RegExp()

module.exports = handler