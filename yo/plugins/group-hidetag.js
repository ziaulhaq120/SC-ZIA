const { generateWAMessageFromContent } = require('@adiwajshing/baileys')

let handler = async (m, { conn, text, participants }) => {
    let q = m.quoted ? m.quoted : m
    let mime = (q.msg || q).mimetype || q.mediaType || ''
    text = text || q.text || q.caption || q.description || ''

    if (!text && !mime) return

    const fkontak = {
        key: {
            participants: "0@s.whatsapp.net",
            remoteJid: "status@broadcast",
            fromMe: false,
            id: "Halo"
        },
        message: {
            contactMessage: {
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Bot;Hidetag;;;
FN:Hidetag
TEL;waid=${m.sender.split('@')[0]}:${m.sender.split('@')[0]}
END:VCARD`
            }
        },
        participant: "0@s.whatsapp.net"
    }

    let mentions = participants.map(a => a.id)

    if (/image|video|audio/.test(mime)) {
        let media = await q.download()
        if (!media) return

        let type = mime.includes('image')
            ? 'image'
            : mime.includes('video')
            ? 'video'
            : 'audio'

        let msg = {
            [type]: media,
            mentions
        }

        if (type !== 'audio') msg.caption = text
        if (type === 'audio') msg.mimetype = 'audio/mpeg'

        await conn.sendMessage(m.chat, msg, { quoted: fkontak })

    } else if (/sticker/.test(mime)) {
        let media = await q.download()
        if (!media) return
        await conn.sendMessage(
            m.chat,
            { sticker: media, mentions },
            { quoted: fkontak }
        )

    } else {
        await conn.sendMessage(
            m.chat,
            { text, mentions },
            { quoted: fkontak }
        )
    }
}

handler.help = ['hidetag']
handler.tags = ['group']
handler.command = /^(hidetag|ht|h)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true

module.exports = handler