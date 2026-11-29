let handler = async (m, { conn }) => {
  const fs = require('fs')
  const path = require('path')
  
  const possiblePaths = [
    'libmenu/dingin.mp3',
    './libmenu/dingin.mp3',
    path.join(__dirname, 'libmenu/dingin.mp3'),
    path.join(process.cwd(), 'libmenu/dingin.mp3')
  ]
  
  let audioBuffer
  for (const audioPath of possiblePaths) {
    try {
      if (fs.existsSync(audioPath)) {
        audioBuffer = fs.readFileSync(audioPath)
        break
      }
    } catch (e) {}
  }
  
  await conn.sendMessage(m.chat, {
    audio: audioBuffer,
    mimetype: 'audio/mpeg',
    fileName: 'dingin.mp3'
  }, { quoted: m })
}

handler.customPrefix = /^[a-zA-Z]$/
handler.command = new RegExp
handler.exp = 0

module.exports = handler