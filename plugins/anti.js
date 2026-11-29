let antilinkWA = {}

const handler = async (m, { conn, args, isAdmin, isBotAdmin, command }) => {
  if (!m.isGroup) return m.reply('Fitur ini hanya untuk grup.')
  if (!isAdmin) return m.reply('Lu bukan admin.')

  const status = args[0]
  if (!status || !['on', 'off'].includes(status)) {
    return m.reply(`Gunakan *${command} on* untuk aktif, atau *${command} off* untuk nonaktif.`)
  }

  antilinkWA[m.chat] = status === 'on'
  m.reply(`Antilink WhatsApp sekarang *${status === 'on' ? 'AKTIF' : 'NONAKTIF'}*!`)
}

handler.before = async (m, { conn, isAdmin, isBotAdmin }) => {
  if (!m.isGroup || !isBotAdmin) return
  if (!antilinkWA[m.chat]) return

  const regexWA = /(https?:\/\/)?chat\.whatsapp\.com\/[A-Za-z0-9]{20,}/i

  if (regexWA.test(m.text)) {
    if (!isAdmin) {
      await m.reply('Link undangan WhatsApp terdeteksi. Kamu akan dikeluarkan!')
      await conn.groupParticipantsUpdate(m.chat, [m.sender], 'remove').catch(console.error)
    }
  }
}

handler.help = ['antilinkwa']
handler.tags = ['group']
handler.command = /^antilinkwa$/i
handler.admin = true
handler.group = true
handler.botAdmin = true

module.exports = handler