let handler = async (m, { conn, isOwner, text }) => {
    if (!text) throw 'Masukkan user/id group yang ingin di ban\n\nExample:\n.ban 6282361160044|1jam\n.ban @user|2hari\n.ban 2837372829@g.us|30menit\n\nFormat waktu: detik, menit, jam, hari'
    
    let who
    let timeInput = ''
    let duration = 0
    
    if (text.includes('|')) {
        const parts = text.split('|')
        who = parts[0].trim()
        timeInput = parts[1].trim().toLowerCase()
    } else {
        who = text
        timeInput = 'permanent'
    }
    
    if (timeInput !== 'permanent') {
        const timeMatch = timeInput.match(/^(\d+)(detik|menit|jam|hari)$/)
        if (!timeMatch) throw 'Format waktu salah! Contoh: 30detik, 2menit, 1jam, 7hari'
        
        const value = parseInt(timeMatch[1])
        const unit = timeMatch[2]
        
        switch (unit) {
            case 'detik': duration = value * 1000; break
            case 'menit': duration = value * 60 * 1000; break
            case 'jam': duration = value * 60 * 60 * 1000; break
            case 'hari': duration = value * 24 * 60 * 60 * 1000; break
        }
        
        if (duration <= 0) throw 'Waktu harus lebih dari 0'
    }
    
    // Simpan info group dimana ban dilakukan
    const banGroup = m.isGroup ? m.chat : null
    const banGroupName = m.isGroup ? await conn.getName(m.chat) : 'Private Chat'
    
    if (m.isGroup) {
        if (isOwner) {
            if (m.mentionedJid && m.mentionedJid.length > 0) {
                who = m.mentionedJid[0]
            } else if (m.quoted) {
                who = m.quoted.sender
            } else if (who.includes('@g.us')) {
                who = who
            } else {
                who = who.replace(/[^0-9]/g, '') + '@s.whatsapp.net'
            }
        } else {
            who = m.chat
        }
    } else {
        if (!isOwner) {
            global.dfail('owner', m, conn)
            throw false
        }
        who = who.includes('@g.us') ? who : who.replace(/[^0-9]/g, '') + '@s.whatsapp.net'
    }

    try {
        const isGroup = who.endsWith('@g.us')
        const name = await conn.getName(who) || (isGroup ? 'Grup ini' : 'User ini')
        
        if (isGroup) {
            if (!global.db.data.chats[who]) global.db.data.chats[who] = {}
            global.db.data.chats[who].isBanned = true
            if (timeInput !== 'permanent') {
                global.db.data.chats[who].banExpire = Date.now() + duration
                global.db.data.chats[who].bannedBy = m.sender
                global.db.data.chats[who].banDuration = timeInput
                global.db.data.chats[who].banGroup = banGroup // Simpan group asal
            }
        } else {
            if (!global.db.data.users[who]) global.db.data.users[who] = {}
            global.db.data.users[who].banned = true
            if (timeInput !== 'permanent') {
                global.db.data.users[who].banExpire = Date.now() + duration
                global.db.data.users[who].bannedBy = m.sender
                global.db.data.users[who].banDuration = timeInput
                global.db.data.users[who].banGroup = banGroup // Simpan group asal
            }
        }
        
        let timeText = timeInput === 'permanent' ? 'Permanen' : timeInput
        await m.reply(`✅ Berhasil ban!\n📛 ${await conn.user.name} nonaktif di ${name}\n⏰ Durasi: ${timeText}`)
        
        // Set timer untuk auto unban jika bukan permanent
        if (timeInput !== 'permanent') {
            setTimeout(async () => {
                try {
                    if (isGroup) {
                        if (global.db.data.chats[who]) {
                            global.db.data.chats[who].isBanned = false
                            const banGroup = global.db.data.chats[who].banGroup
                            delete global.db.data.chats[who].banExpire
                            delete global.db.data.chats[who].bannedBy
                            delete global.db.data.chats[who].banDuration
                            delete global.db.data.chats[who].banGroup
                            
                            // Kirim notifikasi unban ke group asal
                            if (banGroup) {
                                await conn.sendMessage(banGroup, { 
                                    text: `🔄 *AUTO UNBAN*\n📛 Grup *${name}* telah diunban otomatis\n⏰ Durasi ban telah habis: ${timeInput}\n👤 Diunban oleh: System`
                                })
                            }
                        }
                    } else {
                        if (global.db.data.users[who]) {
                            global.db.data.users[who].banned = false
                            const banGroup = global.db.data.users[who].banGroup
                            delete global.db.data.users[who].banExpire
                            delete global.db.data.users[who].bannedBy
                            delete global.db.data.users[who].banDuration
                            delete global.db.data.users[who].banGroup
                            
                            // Kirim notifikasi unban ke group asal
                            if (banGroup) {
                                await conn.sendMessage(banGroup, { 
                                    text: `🔄 *AUTO UNBAN*\n📛 User *${name}* telah diunban otomatis\n⏰ Durasi ban telah habis: ${timeInput}\n👤 Diunban oleh: System`
                                })
                            }
                        }
                    }
                    console.log(`✅ Auto unban: ${who} (${name})`)
                } catch (error) {
                    console.error('Error saat auto unban:', error)
                }
            }, duration)
        }
        
    } catch (e) {
        console.error(e)
        throw `Error: ${e.message}`
    }
}

handler.help = ['ban <user/group>|<waktu>']
handler.tags = ['owner']
handler.command = /^ban2$/i
handler.owner = true

module.exports = handler