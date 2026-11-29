const fetch = require('node-fetch')
const fs = require('fs')
const { MessageType } = require('@adiwajshing/baileys')
const { sticker5 } = require('../lib/sticker')

let handler = async (m, { conn, text, args }) => {
  if (!args[0]) throw '📌 Contoh penggunaan:\n\n*.emojimix 🤨+😣*'
  try {
    let [emoji1, emoji2] = text.split`+`
    if (!emoji1 || !emoji2) throw 'Gunakan format: *.emojimix 😙+😊*'

    let res = await fetch(`https://api.betabotz.eu.org/api/emoji/emojimix?emoji1=${encodeURIComponent(emoji1)}&emoji2=${encodeURIComponent(emoji2)}&apikey=Btz-zia`)
    let json = await res.json()

    if (!json.status || !json.result?.results?.[0]?.media_formats?.png_transparent?.url)
      throw '🚩 Emoji tidak support!'

    let img = json.result.results[0].media_formats.png_transparent.url
    let stiker = await sticker5(img, false, packname, author)

    await conn.sendFile(m.chat, stiker, 'sticker.webp', '', m)
  } catch (e) {
    console.error(e)
    m.reply('*🚩 Emoji tidak support atau terjadi kesalahan!*')
  }
}

handler.help = ['emojimix']
handler.tags = ['sticker']
handler.command = /^(emojimix)$/i
handler.limit = true

module.exports = handler