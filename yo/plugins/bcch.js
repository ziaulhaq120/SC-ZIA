const path = require('path')
const fs = require('fs')
const sharp = require('sharp')

let handler = async (m, { conn, text, isOwner, usedPrefix, command }) => {
    if (!isOwner) throw 'Owner only!'
    if (!text) throw `Gunakan:\n${usedPrefix + command} pesan`

    const fkontak = {
        key: {
            participants: "0@s.whatsapp.net",
            remoteJid: "status@broadcast",
            fromMe: false,
            id: "BOT-BC"
        },
        message: {
            contactMessage: {
                displayName: "Bot Broadcast",
                vcard: `BEGIN:VCARD
VERSION:3.0
N:Broadcast;;;
FN:Bot Broadcast
END:VCARD`
            }
        },
        participant: "0@s.whatsapp.net"
    }

    const thumbPath = path.join(__dirname, '../libmenu/sad.jpg')

    let thumbnailBuffer
    try {
        const original = fs.readFileSync(thumbPath)
        thumbnailBuffer = await sharp(original)
            .resize(96, 96)
            .jpeg({ quality: 60 })
            .toBuffer()
    } catch (e) {
        console.error('Thumbnail error:', e)
        thumbnailBuffer = null
    }

    try {
        await conn.sendMessage(global.idch, {
            text: text,
            contextInfo: {
                externalAdReply: {
                    title: 'selamat menikmati',
                    body: 'zia multi device',
                    thumbnail: thumbnailBuffer,
                    sourceUrl: 'https://whatsapp.com/channel/0029Vao451a2kNFwpmtEq00d',
                    mediaType: 1,
                    renderLargerThumbnail: false
                }
            }
        }, { quoted: fkontak })

        await conn.sendMessage(m.chat, {
            text: 'Broadcast ke channel berhasil'
        }, { quoted: fkontak })

    } catch (err) {
        console.error(err)
        m.reply('Gagal mengirim broadcast ke channel')
    }
}

handler.help = ['bcch <pesan>']
handler.tags = ['owner']
handler.command = /^(bcch|broadcastch)$/i
handler.owner = true

module.exports = handler