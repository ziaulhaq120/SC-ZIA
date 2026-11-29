let handler = async (m, { conn, participants, usedPrefix }) => {
    let id = m.chat
    conn.giveway = conn.giveway || {}

    if (!conn.giveway[id]) {
        return m.reply(
            `_*Tidak ada GIVEAWAY berlangsung digrup ini!*_\n\n*${usedPrefix}mulaigiveaway* - untuk memulai giveaway`
        )
    }

    delete conn.giveway[id]

    await conn.sendMessage(m.chat, {
        text: '*GIVEAWAY* telah selesai',
        mentions: participants.map(v => v.id)
    })
}

handler.help = ['hapusgiveaway']
handler.tags = ['group']
handler.command = /^(delete|hapus)giveaway$/i
handler.group = true
handler.admin = true

module.exports = handler