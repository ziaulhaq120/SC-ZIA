let handler = async (m, { conn, text, command, isAdmin, isOwner }) => {
    if (command === 'antisticker') {
        if (!isAdmin && !isOwner) {
            return m.reply('Hanya admin yang bisa mengatur antisticker!')
        }
        
        let groupData = global.db.data.chats[m.chat] || {}
        
        if (!text || text.toLowerCase() === 'on') {
            groupData.antisticker = true
            if (!global.db.data.chats[m.chat]) {
                global.db.data.chats[m.chat] = {}
            }
            global.db.data.chats[m.chat].antisticker = true
            await m.reply('✅ *Antisticker diaktifkan!*\nSticker dari member akan dihapus otomatis.')
        } else if (text.toLowerCase() === 'off') {
            groupData.antisticker = false
            if (!global.db.data.chats[m.chat]) {
                global.db.data.chats[m.chat] = {}
            }
            global.db.data.chats[m.chat].antisticker = false
            await m.reply('❌ *Antisticker dinonaktifkan!*\nSticker dari member tidak akan dihapus.')
        } else {
            await m.reply(`Penggunaan: ${command} [on/off]\nContoh: ${command} on`)
        }
        return
    }
}

handler.before = async (m, { conn, isAdmin, isOwner, isBotAdmin }) => {
    if (!m.isGroup) return
    
    let groupData = global.db.data.chats[m.chat] || {}
    
    if (!groupData.antisticker) return
    
    if (!isBotAdmin) return
    
    if (m.message?.stickerMessage) {
        const sender = m.sender
        
        // Cek apakah pengirim adalah admin atau owner
        let participants
        try {
            participants = await conn.groupMetadata(m.chat)
            participants = participants.participants
        } catch (e) {
            return
        }
        
        const senderParticipant = participants.find(p => p.id === sender)
        const isSenderAdmin = senderParticipant && (senderParticipant.admin === 'admin' || senderParticipant.admin === 'superadmin')
        
        // JANGAN hapus jika pengirim adalah admin atau owner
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
                console.error('Error menghapus sticker:', e)
            }
        }
    }
}

handler.command = /^antisticker$/i

handler.group = true

handler.admin = true
handler.botAdmin = true

module.exports = handler