const axios = require('axios')

const IMAGE_URL = 'https://cdn.upload.ziaul.biz.id/api/file/wIhot4yZ.jpg'

const replyText = async (m, conn, text) => {
    if (typeof m.reply === 'function') return m.reply(text)
    if (conn && typeof conn.reply === 'function') return conn.reply(m.chat, text, m)
    if (conn && typeof conn.sendMessage === 'function') return conn.sendMessage(m.chat, { text }, { quoted: m })
}

const normalizeJid = (jid) => {
    if (!jid || typeof jid !== 'string') return ''
    return jid.trim()
}

const getRandomGroupMember = async (m, conn) => {
    const candidates = []

    if (m.isGroup && conn) {
        let participants = []
        const groupMeta =
            conn.chats?.[m.chat]?.metadata ||
            conn.groupMetadataCache?.get?.(m.chat) ||
            null

        if (groupMeta?.participants && Array.isArray(groupMeta.participants)) {
            participants = groupMeta.participants
        } else if (typeof conn.groupMetadata === 'function') {
            try {
                const meta = await conn.groupMetadata(m.chat)
                participants = Array.isArray(meta?.participants) ? meta.participants : []
            } catch {}
        }

        for (const p of participants) {
            const jid = normalizeJid(
                typeof p === 'string'
                    ? p
                    : (p?.id || p?.jid || p?.lid || '')
            )
            if (jid && !jid.endsWith('@g.us') && !jid.endsWith('@newsletter') && !jid.endsWith('@broadcast')) {
                candidates.push(jid)
            }
        }
    }

    const pool = candidates.length ? candidates : [m.sender, m.chat].map(normalizeJid).filter(Boolean)
    if (!pool.length) return ''

    const idx = Math.floor(Math.random() * pool.length)
    return pool[idx]
}

let handler = async (m, context = {}) => {
    const conn = context.conn || this

    try {
        const targetJid = await getRandomGroupMember(m, conn)
        const tagText = targetJid ? `@${targetJid.split('@')[0]}` : 'kamu'
        const caption = `mana tahan sini tak jilatin ${tagText}`

        const { data: arrayBuf } = await axios.get(IMAGE_URL, {
            responseType: 'arraybuffer',
            timeout: 30000
        })
        const imageBuffer = Buffer.from(arrayBuf)

        if (!imageBuffer.length) {
            return await replyText(m, conn, 'Gagal mengambil buffer gambar sapi jilat.')
        }

        const payload = {
            image: imageBuffer,
            mimetype: 'image/jpeg',
            caption,
            ...(targetJid ? { mentions: [targetJid] } : {})
        }

        if (conn && typeof conn.sendMessage === 'function') {
            return await conn.sendMessage(m.chat, payload, { quoted: m })
        }
    } catch (err) {
        return await replyText(m, conn, `Error jilat: ${err?.message || 'Gagal memproses gambar'}`)
    }
}

handler.help = ['jilat']
handler.tags = ['fun']
handler.command = /^(jilat)$/i

module.exports = handler
