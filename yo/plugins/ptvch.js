let handler = async (m, { conn, text, usedPrefix, command }) => {
    try {
        if (!global.idch) {
            throw "❌ ID Channel belum diset di config!"
        }

        await conn.sendMessage(m.chat, { react: { text: '⏰', key: m.key } })

        let quoted = m.quoted ? m.quoted : m
        let mime = (quoted.msg || quoted).mimetype || ''

        if (!/video/.test(mime)) {
            throw "❌ Reply video yang mau dikirim ke channel!"
        }

        let media = await quoted.download()
        
        await conn.sendMessage(global.idch, {
            video: media,
            gifPlayback: false,
            ptv: true,
            caption: text ? text : `📹 Video dari @${m.sender.split('@')[0]}`,
            mentions: [m.sender]
        })

        await m.reply(`✅ Video PTV berhasil dikirim ke channel!`)
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })

    } catch (e) {
        console.error(e)
        await conn.sendMessage(m.chat, { react: { text: '✖️', key: m.key } })
        await m.reply(`❌ Error: ${e.message}`)
    }
}

handler.help = ['ptvch'].map(v => v + ' [caption]')
handler.tags = ['owner']
handler.command = /^(ptvch|kirimptv)$/i
handler.owner = true
handler.limit = false

module.exports = handler