let handler = async (m, { conn }) => {
  let url = `https://api.betabotz.eu.org/api/asupan/euni?apikey=Btz-zia`
  try {
    await conn.sendFile(m.chat, url, 'euni.mp4', '', m)
  } catch (e) {
    console.log(e)
    m.reply('Maaf, video Euni tidak dapat diambil.')
  }
}

handler.help = ['euni']
handler.tags = ['asupan']
handler.command = /^euni$/i
handler.limit = true

module.exports = handler