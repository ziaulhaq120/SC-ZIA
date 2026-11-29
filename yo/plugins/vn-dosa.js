let handler = async (m, { conn }) => {
  const dosa = [
    "https://files.catbox.moe/qgfp90.mp3",
    "https://files.catbox.moe/5si5mo.mp3"
  ]
  
  const url = dosa[Math.floor(Math.random() * dosa.length)]

  await conn.sendMessage(m.chat, {
    audio: { url },
    mimetype: 'audio/mpeg',
    ptt: false
  }, { quoted: m })
}

handler.customPrefix = /^(anj|kontol|ngentod|asu|anjing|puki|babi|bokep|bagi hentai|mau coli|mau colmek|mau ngocok|bagi bokep|coli|bokep|hentai|nonton bokep|nonton hentai|nyari bokep|nyari hentai)$/i
handler.command = new RegExp()

module.exports = handler