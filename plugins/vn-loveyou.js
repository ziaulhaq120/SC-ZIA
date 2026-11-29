const love = [
  "https://files.catbox.moe/086y28.mp3",
  "https://files.catbox.moe/vkuswg.mp3"
]

function getRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

let handler = async (m, { conn }) => {
  const url = getRandom(love)

  await conn.sendMessage(
    m.chat,
    {
      audio: { url },
      mimetype: 'audio/mpeg',
      ptt: false
    },
    { quoted: m }
  )
}

handler.customPrefix = /^(lopyou|lopyu|loveyou|love|lope|love you|i love you|i love u|love u|i love)$/i
handler.command = new RegExp()

module.exports = handler