module.exports.before = async function (m, { conn, isBotAdmin }) {
  if (!m.isGroup) return
  if (!isBotAdmin) return
  if (m.fromMe) return

  let text =
    m.text ||
    m.message?.extendedTextMessage?.text ||
    m.message?.conversation ||
    ''

  if (!text) return

  let t = text.toLowerCase()

  // Deteksi kata trigger
  if (
    t.includes('@all') ||
    t.includes('@semua') ||
    t.includes('tag semua')
  ) {
    try {
      await conn.sendMessage(m.chat, {
        delete: m.key
      })
    } catch (err) {
      console.log('Gagal hapus:', err)
    }
  }
}