const handler = async (m, { conn, text, participants }) => {
  try {
    let who

    // Kalau ada reply
    if (m.quoted) {
      who = m.quoted.sender
    } 
    // Kalau ada tag
    else if (m.mentionedJid && m.mentionedJid.length > 0) {
      who = m.mentionedJid[0]
    } 
    // Kalau ga ada reply/tag, ambil dari input teks (misal: .getpp 628xxx)
    else if (text) {
      who = text.replace(/[^0-9]/g, '') + '@s.whatsapp.net'
    } 
    // Kalau ga ada semua, otomatis ambil dari user sendiri
    else {
      who = m.sender
    }

    let pp
    try {
      pp = await conn.profilePictureUrl(who, 'image')
    } catch {
      pp = 'https://telegra.ph/file/4cc2712aeb15b81d72e8f.jpg' // fallback no pp
    }

    await conn.sendFile(m.chat, pp, 'pp.jpg', `📸 Foto profil @${who.split('@')[0]}`, m, false, {
      mentions: [who]
    })

  } catch (err) {
    console.error(err)
    m.reply('❌ Gagal mengambil foto profil')
  }
}

handler.help = ['getpp @tag / reply / nomor']
handler.tags = ['tools']
handler.command = /^getpp$/i

module.exports = handler