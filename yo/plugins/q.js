let handler = async (m, { conn }) => {

  let data = {
    chat: m.chat,
    sender: m.sender,
    isGroup: m.isGroup,
    key: m.key,
    messageType: Object.keys(m.message || {}),
    mentionedJid: m.message?.extendedTextMessage?.contextInfo?.mentionedJid || [],
    groupMentions: m.message?.extendedTextMessage?.contextInfo?.groupMentions || [],
    raw: m.message
  }

  let teks = '📦 *DATA MESSAGE*\n\n'
  teks += '```' + JSON.stringify(data, null, 2) + '```'

  await conn.sendMessage(m.chat, { text: teks })
}

handler.help = ['q']
handler.tags = ['debug']
handler.command = /^q$/i

module.exports = handler