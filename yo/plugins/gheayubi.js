let handler = async (m, { conn }) => {
  const url = 'https://api.betabotz.eu.org/api/asupan/gheayubi?apikey=Btz-zia'
  try {
    await conn.sendFile(m.chat, url, 'gheayubi.mp4', '', m)
  } catch (e) {
    console.error(e)
    m.reply('Maaf, video Ghea Youbi tidak dapat diambil.')
  }
}

handler.help = ['gheayubi']
handler.tags = ['asupan']
handler.command = /^gheayubi$/i
handler.limit = true

module.exports = handler