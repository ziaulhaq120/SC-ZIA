let handler = async (m, { conn, args, usedPrefix, command }) => {
    if (!m.isGroup) throw '❌ Command ini hanya bisa digunakan di group!'
    
    if (args.length < 2) throw `❌ Format salah!\n\nContoh:\n${usedPrefix + command} @user 10\n${usedPrefix + command} 6281234567890 5`
    
    let target = args[0]
    let count = parseInt(args[1])
    
    if (isNaN(count) || count < 1 || count > 50) throw '❌ Jumlah spam harus antara 1-50!'
    
    let who
    if (target.startsWith('@')) {
        if (m.mentionedJid && m.mentionedJid.length > 0) {
            who = m.mentionedJid[0]
        } else {
            let num = target.replace('@', '').replace(/[^0-9]/g, '')
            if (num.length >= 10) {
                who = num + '@s.whatsapp.net'
            } else {
                throw '❌ User tidak ditemukan! Pastikan mention user yang valid.'
            }
        }
    } else {
        who = target.replace(/[^0-9]/g, '') + '@s.whatsapp.net'
    }
    
    if (!who || !who.includes('@s.whatsapp.net')) {
        throw '❌ Format user tidak valid!'
    }
    
    let userName = await conn.getName(who) || 'User'
    
    await m.reply(`🚀 Memulai spam mention...\n👤 Target: ${userName}\n🔢 Jumlah: ${count}x`)
    
    try {
        for (let i = 1; i <= count; i++) {
            await conn.sendMessage(m.chat, {
                text: `@${who.replace('@s.whatsapp.net', '')}`,
                mentions: [who]
            })
            
            await new Promise(resolve => setTimeout(resolve, 500))
        }
        
        await m.reply(`✅ Berhasil spam mention ${count}x ke ${userName}`)
        
    } catch (error) {
        console.error('Error detail:', error)
        throw '❌ Gagal melakukan spam. Pastikan bot adalah admin dan memiliki permission mengirim pesan.'
    }
}

handler.help = ['spam <@user/nomor> <jumlah>']
handler.tags = ['group']
handler.command = /^spam$/i
handler.group = true
handler.botAdmin = true
handler.admin = true
handler.owner = true

module.exports = handler