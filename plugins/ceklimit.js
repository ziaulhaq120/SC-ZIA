let handler = async (m, { conn, text, mentionedJid, isOwner, isAdmin }) => {
  if (!isOwner && !isAdmin) {
    return m.reply('Hanya owner dan admin yang bisa menggunakan command ini!')
  }

  let users = []

  /* ========== AMBIL MENTION ASLI ========= */
  const realMentions =
    m.message?.extendedTextMessage?.contextInfo?.mentionedJid || []

  if (realMentions.length > 0) {
    users = realMentions
  } else if (text) {
    let num = text.replace(/[^0-9]/g, '')
    if (num.length < 8) {
      users = [m.sender]
    } else {
      if (num.startsWith('0')) num = '62' + num.slice(1)
      if (!num.startsWith('62')) num = '62' + num
      users = [num + '@s.whatsapp.net']
    }
  } else {
    users = [m.sender]
  }

  let message = '*CEK LIMIT USER*\n\n'
  let mentions = []

  for (let jid of users) {
    const user = global.db.data.users[jid]
    const short = jid.split('@')[0]
    mentions.push(jid)

    if (!user) {
      message += `@${short}\n`
      message += `Status: Data tidak ditemukan\n`
      message += `──────────────\n\n`
      continue
    }

    message += `@${short}\n`
    message += `Limit: ${user.limit ?? 0}\n`
    message += `Registered: ${user.registered ? 'Ya' : 'Tidak'}\n`
    message += `Premium: ${user.premium ? 'Ya' : 'Tidak'}\n`
    message += `Level: ${user.level || 1}\n`
    message += `Exp: ${user.exp || 0}\n`
    message += `──────────────\n\n`
  }

  await conn.sendMessage(
    m.chat,
    { text: message, mentions },
    { quoted: m }
  )
}

handler.help = ['ceklimit [@user / 628xxx]']
handler.tags = ['owner']
handler.command = /^(ceklimit|cekresetlimit)$/i
handler.owner = true
handler.group = true
handler.admin = true

module.exports = handler