let handler = async (m, { conn }) => {
    if (!m.isGroup) throw 'Perintah ini hanya bisa digunakan di grup'

    const groupId = m.chat
    
    await m.reply(`📱 *ID GROUP*\n\n\`\`\`${groupId}\`\`\``)
}

handler.command = /^(cekidgc)$/i
handler.tags = ['group']
handler.help = ['cekidgc']
handler.group = true

module.exports = handler