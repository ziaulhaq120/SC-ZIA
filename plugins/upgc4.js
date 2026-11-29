const baileys = require("@adiwajshing/baileys")
const crypto = require("node:crypto")

async function groupStatus(conn, jid, content) {
    const { backgroundColor } = content
    delete content.backgroundColor

    const inside = await baileys.generateWAMessageContent(content, {
        upload: conn.waUploadToServer,
        backgroundColor
    })

    const messageSecret = crypto.randomBytes(32)

    const m = baileys.generateWAMessageFromContent(
        jid,
        {
            messageContextInfo: {
                messageSecret
            },
            groupStatusMessageV2: {
                message: {
                    ...inside,
                    messageContextInfo: {
                        messageSecret
                    }
                }
            }
        },
        {}
    )

    await conn.relayMessage(jid, m.message, {
        messageId: m.key.id
    })

    return m
}

let handler = async (m, { conn, prefix = ".", command }) => {

    const quoted = m.quoted ? m.quoted : m
    const mime = (quoted.msg || quoted).mimetype || ""

    const textToParse = m.text || m.body || ""
    const caption = textToParse.replace(
        new RegExp(`^\\${prefix}${command}\\s*`, "i"),
        ""
    ).trim()

    const jid = m.chat

    try {

        if (!mime && !caption) {
            return m.reply(
                `Reply media atau tambahkan teks.\nContoh:\n${prefix}${command} (reply image/video/audio) Hai ini saya`
            )
        }

        let payload = {}

        if (/image/.test(mime)) {
            const buffer = await quoted.download()
            payload = {
                image: buffer,
                caption
            }

        } else if (/video/.test(mime)) {
            const buffer = await quoted.download()
            payload = {
                video: buffer,
                caption
            }

        } else if (/audio/.test(mime)) {
            const buffer = await quoted.download()
            payload = {
                audio: buffer,
                mimetype: "audio/mp4"
            }

        } else if (caption) {
            payload = {
                text: caption
            }

        } else {
            return m.reply(
                `Reply media atau tambahkan teks.\nContoh:\n${prefix}${command} (reply image/video/audio) Hai ini saya`
            )
        }

        await groupStatus(conn, jid, payload)

        await conn.sendMessage(m.chat, {
            react: {
                text: "✅",
                key: m.key
            }
        })

    } catch (e) {
        console.log(e)
        m.reply("❌ Gagal upload group story")
    }
}

handler.help = ["upgc4"]
handler.tags = ["tools"]
handler.command = /^upgc4$/i
handler.group = true

module.exports = handler