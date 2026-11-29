module.exports = async function (m, { conn, isBotAdmin }) {
  if (!m.isGroup) return
  if (!isBotAdmin) return

  try {
    // akses pesan quotedMessage
    const qMsg = m.message?.extendedTextMessage?.contextInfo?.quotedMessage
    if (!qMsg) return

    // cek apakah ini status mention (tag story)
    const isStatusMention = qMsg.groupStatusMentionMessage?.message?.protocolMessage?.type === 'STATUS_MENTION_MESSAGE'

    if (isStatusMention) {
      // opsi 1: kirim peringatan ke grup (bisa diganti log ke admin)
      await conn.sendMessage(m.chat, { text: '🚫 Tag story ke grup tidak diperbolehkan!' }, { quoted: m })

      // opsi 2: log ke console
      console.log('Detected story mention by:', m.sender, 'in chat:', m.chat)
    }
  } catch (e) {
    console.error(e)
  }
}