let handler = async (m, { conn, text, command, isAdmin, isOwner }) => {
    if (command === 'antitenor') {
        if (!isAdmin && !isOwner) {
            return m.reply('Hanya admin yang bisa mengatur antitenor!')
        }
        
        let groupData = global.db.data.chats[m.chat] || {}
        
        if (!text || text.toLowerCase() === 'on') {
            groupData.antitenor = true
            if (!global.db.data.chats[m.chat]) {
                global.db.data.chats[m.chat] = {}
            }
            global.db.data.chats[m.chat].antitenor = true
            await m.reply('✅ *Antitenor diaktifkan!*\nVideo tenor akan dihapus otomatis.')
        } else if (text.toLowerCase() === 'off') {
            groupData.antitenor = false
            if (!global.db.data.chats[m.chat]) {
                global.db.data.chats[m.chat] = {}
            }
            global.db.data.chats[m.chat].antitenor = false
            await m.reply('❌ *Antitenor dinonaktifkan!*\nVideo tenor tidak akan dihapus.')
        } else {
            await m.reply(`Penggunaan: ${command} [on/off]\nContoh: ${command} on`)
        }
        return
    }
}

handler.before = async (m, { conn, isAdmin, isOwner, isBotAdmin }) => {
    if (!m.isGroup) return
    
    let groupData = global.db.data.chats[m.chat] || {}
    
    if (!groupData.antitenor) return
    
    if (!isBotAdmin) return
    
    if (m.message?.videoMessage) {
        const videoMsg = m.message.videoMessage
        
        let isTenor = false
        
        if (videoMsg.fileLength && videoMsg.fileLength < 100 * 1024) {
            isTenor = true
        }
        
        if (videoMsg.seconds && videoMsg.seconds < 10) {
            isTenor = true
        }
        
        let captionText = videoMsg.caption || ''
        if (captionText.includes('tenor.com') || captionText.includes('gif')) {
            isTenor = true
        }
        
        if (m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.length > 0) {
            isTenor = true
        }
        
        if (videoMsg.mimetype && videoMsg.mimetype.includes('gif')) {
            isTenor = true
        }
        
        if (videoMsg.fileName && (
            videoMsg.fileName.includes('tenor') || 
            videoMsg.fileName.includes('gif') ||
            videoMsg.fileName.match(/\.gif$/i)
        )) {
            isTenor = true
        }
        
        if (isTenor) {
            const sender = m.sender
            
            let participants
            try {
                const groupMetadata = await conn.groupMetadata(m.chat)
                participants = groupMetadata.participants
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
                    console.error('Error menghapus video tenor:', e)
                }
            }
        }
    }
    
    if (m.text) {
        const tenorPatterns = [
            /tenor\.com\/view\//i,
            /tenor\.com\/gif\//i,
            /giphy\.com\/gifs\//i,
            /media\.tenor\.com\//i,
            /https:\/\/tenor\.[a-z]+\/[a-zA-Z0-9]+/i
        ]
        
        for (let pattern of tenorPatterns) {
            if (pattern.test(m.text)) {
                const sender = m.sender
                
                let participants
                try {
                    const groupMetadata = await conn.groupMetadata(m.chat)
                    participants = groupMetadata.participants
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
                        console.error('Error menghapus link tenor:', e)
                    }
                }
                break
            }
        }
    }
}

handler.command = /^antitenor$/i

handler.group = true

handler.admin = true
handler.botAdmin = true

module.exports = handler