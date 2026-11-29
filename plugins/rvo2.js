const fetch = require('node-fetch')
const fs = require('fs')
const path = require('path')

let handler = async (m, { conn }) => {
  if (!m.quoted) return m.reply('⚠️ Reply pesan view once!')
  
  const quoted = m.quoted
  if (!quoted.viewOnce) return m.reply('❌ Bukan pesan view once')
  
  try {
    // Download media
    let media = await quoted.download()
    
    // Kirim ke user
    await conn.sendFile(m.chat, media, 'viewonce.jpg', '🔓 Media view once berhasil disadap!', m)
    
  } catch (e) {
    m.reply('❌ Gagal download: ' + e.message)
  }
}

handler.help = ['rvo2', 'viewonce']
handler.tags = ['tools']
handler.command = /^(rvo2|viewonce|sadap)$/i
handler.limit = true

module.exports = handler