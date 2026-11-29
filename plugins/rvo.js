/**
 * ============================================================================
 *  ZIA-MD — Retrieve View-Once (`plugins/rvo.js`)
 *  Diperbarui: 2026-11-27
 * ----------------------------------------------------------------------------
 *  Mengambil kembali media View-Once (foto, video, audio/VN) menggunakan
 *  `@adiwajshing/baileys` serta salinan pesan dari store memori bot.
 * ============================================================================
 */

const baileys = require('@adiwajshing/baileys')

const downloadContentFromMessage = baileys.downloadContentFromMessage
const normalizeMessageContent = baileys.normalizeMessageContent

function unwrapViewOnce(rawMessage) {
    let cur = typeof normalizeMessageContent === 'function'
        ? (normalizeMessageContent(rawMessage) || rawMessage)
        : rawMessage
    let isViewOnce = false

    for (let i = 0; i < 6 && cur; i++) {
        const vo = cur.viewOnceMessage || cur.viewOnceMessageV2 || cur.viewOnceMessageV2Extension
        if (vo?.message) {
            isViewOnce = true
            cur = typeof normalizeMessageContent === 'function'
                ? (normalizeMessageContent(vo.message) || vo.message)
                : vo.message
            continue
        }

        const wrapper = cur.ephemeralMessage || cur.documentWithCaptionMessage
        if (wrapper?.message) {
            cur = typeof normalizeMessageContent === 'function'
                ? (normalizeMessageContent(wrapper.message) || wrapper.message)
                : wrapper.message
            continue
        }

        break
    }

    let type = null
    if (cur?.imageMessage) type = 'image'
    else if (cur?.videoMessage) type = 'video'
    else if (cur?.audioMessage) type = 'audio'

    return {
        type,
        media: type ? cur[`${type}Message`] : null,
        isViewOnce
    }
}

async function downloadBuffer(mediaObj, type, conn) {
    if (typeof downloadContentFromMessage === 'function') {
        const stream = await downloadContentFromMessage(mediaObj, type)
        const chunks = []
        for await (const chunk of stream) {
            chunks.push(chunk)
        }
        return Buffer.concat(chunks)
    }

    if (typeof conn?.downloadM === 'function') {
        return await conn.downloadM(mediaObj, type)
    }

    if (typeof conn?.downloadMediaMessage === 'function') {
        return await conn.downloadMediaMessage(
            { message: { [`${type}Message`]: mediaObj } },
            'buffer',
            {}
        )
    }

    throw new Error('Fungsi download media tidak tersedia')
}

let handler = async (m, { conn, usedPrefix, command }) => {
    const contextInfo = m.message?.extendedTextMessage?.contextInfo
    const quotedId = contextInfo?.stanzaId

    if (!quotedId) {
        return m.reply(`Reply pesan View-Once (foto, video, atau audio) dengan perintah *${usedPrefix + command}*`)
    }

    const stored = global.vvStore?.get(quotedId)
    const sources = [
        stored?.message,
        contextInfo?.quotedMessage,
        m.quoted?.message
    ].filter(Boolean)

    let buffer = null
    let found = null

    for (const src of sources) {
        const unwrapped = unwrapViewOnce(src)
        if (!unwrapped.type || !unwrapped.media) continue

        try {
            buffer = await downloadBuffer(unwrapped.media, unwrapped.type, conn)
            if (buffer && buffer.length > 0) {
                found = unwrapped
                break
            }
        } catch {}
    }

    if (!buffer || !found) {
        return m.reply('Gagal mengambil media View-Once. Pastikan pesan dikirim saat bot aktif dan masih ada di memori.')
    }

    const caption = found.media?.caption
        ? `🔓 *VIEW-ONCE*\n\n${found.media.caption}`
        : '🔓 *VIEW-ONCE*'

    if (found.type === 'image') {
        await conn.sendMessage(m.chat, { image: buffer, caption }, { quoted: m })
    } else if (found.type === 'video') {
        await conn.sendMessage(m.chat, { video: buffer, caption }, { quoted: m })
    } else if (found.type === 'audio') {
        await conn.sendMessage(m.chat, {
            audio: buffer,
            mimetype: found.media.mimetype || 'audio/ogg; codecs=opus',
            ptt: Boolean(found.media.ptt)
        }, { quoted: m })
    }
}

handler.help = ['rvo', 'vv', 'vo', 'viewonce']
handler.tags = ['tools']
handler.command = /^(rvo|vv|vo|viewonce)$/i

module.exports = handler