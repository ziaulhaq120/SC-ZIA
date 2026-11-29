let handler = async (m, { conn }) => {
  let text = m.quoted?.text || m.text
  if (!text) return m.reply('Reply atau kirim link channel WhatsApp')

  let match = text.match(/whatsapp\.com\/channel\/([0-9A-Za-z]+)/i)
  if (!match) return m.reply('Link channel tidak valid')

  let inviteCode = match[1]

  try {
    let meta = await conn.newsletterMetadata('invite', inviteCode)

    if (!meta || !meta.id) throw 'ID tidak ditemukan'

    await m.reply(
      `ID NEWSLETTER\n\n${meta.id}`
    )
  } catch (e) {
    console.error(e)
    m.reply('Gagal mengambil ID newsletter')
  }
}

handler.help = ['cekidch']
handler.tags = ['tools']
handler.command = /^cekidch$/i

module.exports = handler