let handler = async (m, { args, isAdmin }) => {
    if (!m.isGroup) return
    if (!isAdmin) return m.reply('Khusus admin.')

    if (!global.db.data.chats[m.chat])
        global.db.data.chats[m.chat] = {}

    let chat = global.db.data.chats[m.chat]

    if (args[0] === 'on') {
        chat.antiCall = true
        return m.reply('✅ Anti Call berhasil diaktifkan.')
    }

    if (args[0] === 'off') {
        chat.antiCall = false
        return m.reply('❌ Anti Call berhasil dimatikan.')
    }
}

handler.help = ['call on', 'call off']
handler.tags = ['group']
handler.command = /^call$/i
handler.group = true
handler.admin = true

module.exports = handler

// ============================
// EVENT LISTENER (WAJIB ADA)
// ============================

module.exports.after = function (conn) {

    conn.ev.on('call', async (calls) => {
        for (let call of calls) {

            if (call.isGroup) continue // skip kalau bukan group call

            let jid = call.from

            // cek semua group
            for (let chatId in global.db.data.chats) {
                let chat = global.db.data.chats[chatId]
                if (!chat.antiCall) continue

                try {
                    await conn.groupParticipantsUpdate(chatId, [jid], 'remove')
                    await conn.sendMessage(chatId, {
                        text: '🚫 Pengguna di kick karena melakukan panggilan.'
                    })
                } catch (e) {}
            }
        }
    })
}