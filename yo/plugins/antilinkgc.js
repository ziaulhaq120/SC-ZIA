let handler = async (m, { conn, text, command, isAdmin, isOwner, groupMetadata }) => {
    if (command === 'antilinkgc') {
        if (!isAdmin && !isOwner) {
            return m.reply('Hanya admin yang bisa mengatur antilinkgc!')
        }
        
        let groupData = global.db.data.chats[m.chat] || {}
        
        if (!text || text.toLowerCase() === 'on') {
            groupData.antilinkgc = true
            if (!global.db.data.chats[m.chat]) {
                global.db.data.chats[m.chat] = {}
            }
            global.db.data.chats[m.chat].antilinkgc = true
            await m.reply('✅ *Antilink GC diaktifkan!*\nLink grup WhatsApp akan dihapus otomatis.')
        } else if (text.toLowerCase() === 'off') {
            groupData.antilinkgc = false
            if (!global.db.data.chats[m.chat]) {
                global.db.data.chats[m.chat] = {}
            }
            global.db.data.chats[m.chat].antilinkgc = false
            await m.reply('❌ *Antilink GC dinonaktifkan!*\nLink grup WhatsApp tidak akan dihapus.')
        } else {
            await m.reply(`Penggunaan: ${command} [on/off]\nContoh: ${command} on`)
        }
        return
    }
}

handler.before = async (m, { conn, isAdmin, isOwner, isBotAdmin }) => {
    if (!m.isGroup) return
    
    let groupData = global.db.data.chats[m.chat] || {}
    
    if (!groupData.antilinkgc) return
    
    if (!isBotAdmin) return
    
    const linkPatterns = [
        /chat\.whatsapp\.com\/([0-9A-Za-z]{20,24})/i,
        /whatsapp\.com\/channel\//i,
        /whatsapp\.com\/chat\//i,
        /whatsapp\.com\/group\//i
    ]
    
    let messageText = m.text || ''
    let hasLink = false
    
    for (let pattern of linkPatterns) {
        if (pattern.test(messageText)) {
            hasLink = true
            break
        }
    }
    
    if (hasLink) {
        const sender = m.sender
        
        let participants
        try {
            participants = await conn.groupMetadata(m.chat)
            participants = participants.participants
        } catch (e) {
            return
        }
        
        const senderParticipant = participants.find(p => p.id === sender)
        const isSenderAdmin = senderParticipant && (senderParticipant.admin === 'admin' || senderParticipant.admin === 'superadmin')
        
        if (!isSenderAdmin && !isOwner) {
            try {
                await conn.sendMessage(m.chat, {
                    delete: {
                        remoteJid: m.chat,
                        fromMe: false,
                        id: m.id,
                        participant: sender
                    }
                })
                
            } catch (e) {
                console.error('Error menghapus link grup:', e)
            }
        }
    }
}

handler.command = /^antilinkgc$/i

handler.group = true

handler.admin = true
handler.botAdmin = true

module.exports = handler