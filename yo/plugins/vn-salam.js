let handler = async (m, { conn }) => {
  const salam = [
    "https://files.catbox.moe/v96yld.opus"
  ]
  
  // Gunakan random array biasa
  const url = salam[Math.floor(Math.random() * salam.length)]

  await conn.sendMessage(m.chat, {
    audio: { url },
    mimetype: 'audio/mpeg',
    ptt: false
  }, { quoted: m })
}

handler.customPrefix = /^(assalamualaikum|assalamu'alaikum|salam|asalamualaikum|assalam|asalam|salom|shalom)$/i
handler.command = new RegExp()

module.exports = handler;