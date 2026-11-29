let handler = async (m, { conn, text, mentionedJid, isAdmin, isOwner }) => {
    if (!isAdmin && !isOwner) {
        return m.reply('Hanya admin yang bisa menggunakan perintah ini!')
    }
    
    if (!text) {
        return m.reply('Format:\n1. .hapuschat @mention\n2. .aktifchat @mention\n3. .listhapuschat\n\nContoh: .hapuschat @628xxx')
    }
    
    // Command: listhapuschat
    if (text.toLowerCase() === 'list' || text.toLowerCase() === 'listhapuschat') {
        const chatData = global.db.data.chats[m.chat] || {}
        const mutedUsers = chatData.mutedUsers || []
        
        if (mutedUsers.length === 0) {
            return m.reply('📝 *Daftar Hapuschat Kosong*\n\nBelum ada user yang ditambahkan ke hapuschat.')
        }
        
        let message = '📋 *DAFTAR USER HAPUSCHAT*\n\n'
        
        try {
            const participant = await conn.groupMetadata(m.chat)
            
            for (let i = 0; i < mutedUsers.length; i++) {
                const userId = mutedUsers[i]
                const user = participant.participants.find(p => p.id === userId)
                let userInfo = userId.split('@')[0]
                
                if (user) {
                    userInfo = `@${userId.split('@')[0]} (${user.notify || user.id.split('@')[0]})`
                }
                message += `${i + 1}. ${userInfo}\n`
            }
            
            message += `\nTotal: ${mutedUsers.length} user`
            await m.reply(message)
        } catch (e) {
            // Jika gagal mendapatkan metadata grup
            for (let i = 0; i < mutedUsers.length; i++) {
                const userId = mutedUsers[i]
                message += `${i + 1}. @${userId.split('@')[0]}\n`
            }
            message += `\nTotal: ${mutedUsers.length} user`
            await m.reply(message)
        }
        return
    }
    
    // Mendapatkan mentioned user
    let users = mentionedJid || []
    
    if (users.length === 0) {
        // Jika tidak ada mention, coba parse nomor dari text
        let numberMatch = text.match(/\d+/g)
        if (numberMatch) {
            let number = numberMatch.join('')
            if (number.startsWith('0')) {
                number = '62' + number.substring(1)
            } else if (!number.startsWith('62')) {
                number = '62' + number
            }
            users = [number + '@s.whatsapp.net']
        } else {
            return m.reply('Format: .hapuschat @mention\nContoh: .hapuschat @628xxx')
        }
    }
    
    const targetUser = users[0]
    
    // Inisialisasi database untuk grup ini jika belum ada
    if (!global.db.data.chats[m.chat]) {
        global.db.data.chats[m.chat] = {}
    }
    
    // Inisialisasi mutedUsers untuk grup ini jika belum ada
    if (!global.db.data.chats[m.chat].mutedUsers) {
        global.db.data.chats[m.chat].mutedUsers = []
    }
    
    const mutedUsers = global.db.data.chats[m.chat].mutedUsers
    
    // Dapatkan info user
    let userInfo = '@' + targetUser.split('@')[0]
    try {
        const participant = await conn.groupMetadata(m.chat)
        const user = participant.participants.find(p => p.id === targetUser)
        if (user) {
            userInfo = `@${targetUser.split('@')[0]} (${user.notify || user.id.split('@')[0]})`
        }
    } catch (e) {}
    
    // Cek command
    if (m.text.startsWith('.hapuschat')) {
        // Command hapuschat
        if (mutedUsers.includes(targetUser)) {
            return m.reply(`User ${userInfo} sudah dalam daftar hapuschat!`)
        }
        
        // Tambahkan user ke daftar muted
        mutedUsers.push(targetUser)
        global.db.data.chats[m.chat].mutedUsers = mutedUsers
        
        await m.reply(`✅ *User telah ditambahkan ke hapuschat!*\n\nUser: ${userInfo}\nStatus: Semua pesan dari user ini akan otomatis dihapus.\n\nGunakan .aktifchat @mention untuk mengaktifkan kembali.`)
        
    } else if (m.text.startsWith('.aktifchat')) {
        // Command aktifchat
        const userIndex = mutedUsers.indexOf(targetUser)
        if (userIndex === -1) {
            return m.reply(`User ${userInfo} tidak ditemukan dalam daftar hapuschat!`)
        }
        
        // Hapus user dari daftar muted
        mutedUsers.splice(userIndex, 1)
        global.db.data.chats[m.chat].mutedUsers = mutedUsers
        
        await m.reply(`✅ *User telah diaktifkan kembali!*\n\nUser: ${userInfo}\nStatus: User sekarang dapat mengirim pesan dengan normal.`)
    }
}

// Handler untuk menghapus pesan otomatis
handler.before = async (m, { conn, isAdmin, isOwner, isBotAdmin }) => {
    if (!m.isGroup) return
    
    const chatData = global.db.data.chats[m.chat] || {}
    const mutedUsers = chatData.mutedUsers || []
    
    if (mutedUsers.length === 0) return
    
    const sender = m.sender
    
    // Jika pengirim ada dalam daftar muted
    if (mutedUsers.includes(sender)) {
        // Cek apakah pengirim adalah admin
        let participants
        try {
            participants = await conn.groupMetadata(m.chat)
            participants = participants.participants
        } catch (e) {
            return
        }
        
        const senderParticipant = participants.find(p => p.id === sender)
        const isSenderAdmin = senderParticipant && (senderParticipant.admin === 'admin' || senderParticipant.admin === 'superadmin')
        
        // Hapus pesan hanya jika pengirim BUKAN admin dan bot adalah admin
        if (!isSenderAdmin && isBotAdmin) {
            try {
                await conn.sendMessage(m.chat, {
                    delete: {
                        remoteJid: m.chat,
                        fromMe: false,
                        id: m.id,
                        participant: sender
                    }
                })
                
                // Kirim notifikasi ke admin (opsional)
                // await m.reply(`Pesan dari ${sender.split('@')[0]} telah dihapus (hapuschat aktif)`)
                
            } catch (e) {
                console.error('Error menghapus pesan:', e)
            }
        }
    }
}

// Daftar command
handler.help = ['hapuschat @user', 'aktifchat @user', 'listhapuschat']
handler.tags = ['group', 'admin']
handler.command = /^(hapuschat|aktifchat|listhapuschat)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true

module.exports = handler