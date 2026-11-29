let handler = async (m, { conn }) => {
  const baka = [
    "https://files.catbox.moe/f8fme5.mp3"
  ]
  
  const url = baka[Math.floor(Math.random() * baka.length)]

  await conn.sendMessage(m.chat, {
    audio: { url },
    mimetype: 'audio/mpeg',
    ptt: false
  }, { quoted: m })
}

handler.customPrefix = /^(anjay|anjai|anjayy)$/i
handler.command = new RegExp()

module.exports = handler