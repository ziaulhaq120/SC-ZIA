let handler = async (m, { conn }) => {
  const ara = [
    "https://c.termai.cc/a42/7ONnZZw.mp3",
    "https://c.termai.cc/a73/Has1C.mp3",
    "https://c.termai.cc/a50/qn1RN.mp3",
    "https://c.termai.cc/a5/0uI8t.mp3"
  ]
  
  const url = ara[Math.floor(Math.random() * ara.length)]

  await conn.sendMessage(m.chat, {
    audio: { url },
    mimetype: 'audio/mpeg',
    ptt: false
  }, { quoted: m })
}

handler.customPrefix = /^(Ara ara|ara ara|Ara|ara)$/i
handler.command = new RegExp()

module.exports = handler