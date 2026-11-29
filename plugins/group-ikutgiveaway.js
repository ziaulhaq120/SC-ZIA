let handler = async (m, { conn, usedPrefix }) => {
    let id = m.chat
    conn.giveway = conn.giveway || {}

    if (!(id in conn.giveway)) {
        return m.reply(
            `_*Tidak ada GIVEAWAY berlangsung digrup ini!*_\n\n*${usedPrefix}mulaigiveaway* - untuk memulai giveaway`
        )
    }

    let absen = conn.giveway[id][1]

    if (absen.includes(m.sender)) {
        return m.reply('*Kamu sudah ikut!*')
    }

    absen.push(m.sender)

    m.reply(
        `*Done!*\n\nTotal yang sudah ikut GIVEAWAY sebanyak\n*${absen.length} Anggota*`
    )

    let list = absen
        .map((v, i) => `${i + 1}. @${v.split('@')[0]}`)
        .join('\n')

    await conn.sendMessage(
        m.chat,
        {
            text: `*Daftar Peserta Giveaway:*\n\n${list}`,
            mentions: absen
        }
    )
}

handler.help = ['ikutgiveaway']
handler.tags = ['group']
handler.command = /^(ikut|ikutgiveaway)$/i
handler.group = true

module.exports = handler