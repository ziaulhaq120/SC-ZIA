let handler = async (m, { conn, isOwner, isAdmin }) => {
  if (m.isBaileys) return
  if (!(isAdmin || isOwner)) {
    global.dfail('admin', m, conn)
    throw false
  }

  let ownerGroup = m.chat.split`-`[0] + "@s.whatsapp.net"
  let target

  if (m.quoted) {
    if (m.quoted.sender === ownerGroup || m.quoted.sender === conn.user.jid) return
    target = m.quoted.sender
  } else if (m.mentionedJid[0]) {
    let users = m.mentionedJid.filter(
      (u) => !(u == ownerGroup || u.includes(conn.user.jid))
    )
    target = users[0]
  } else {
    throw `Tag atau reply orang yang mau disulap keluar ✨`
  }

  if (!target) throw `Target tidak ditemukan`

  // Ritual sulap sebelum kick 🤣
  let ritual = [
    "🧙‍♂️ *PERHATIAN SEMUA ANGGOTA...*",
    "⚡ Lihat baik-baik... sebuah sulap akan terjadi!",
    "🔮 Konsentrasi... tarik napas dalam-dalam...",
    "✨ 3...",
    "✨ 2...",
    "✨ 1...",
    "💥 *DUARRR!!!*"
  ]

  for (let teks of ritual) {
    await conn.sendMessage(m.chat, { text: teks }, { quoted: m })
    await new Promise(resolve => setTimeout(resolve, 1500)) // jeda 1,5 detik biar dramatis
  }

  // Kick target
  await conn.groupParticipantsUpdate(m.chat, [target], "remove")
  await conn.sendMessage(m.chat, { text: `🎩 @${target.split('@')[0]} telah *disulap keluar* dari grup! ✨`, mentions: [target] }, { quoted: m })
}

handler.help = ['sulap @user (atau reply)']
handler.tags = ['group']
handler.command = /^(sulap)$/i

handler.group = true
handler.botAdmin = true

module.exports = handler