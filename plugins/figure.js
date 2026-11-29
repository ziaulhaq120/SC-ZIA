const fetch = require('node-fetch')
const uploadImage = require('../lib/uploadImage')

let handler = async (m, { conn, usedPrefix, command, text }) => {
    try {
        let q = m.quoted ? m.quoted : m
        let mime = (q.msg || q).mimetype || ''

        if (!/image/.test(mime)) {
            return m.reply(`📸 Silakan kirim foto dengan caption *.${command}* atau reply foto dengan *.${command}*`)
        }

        if (!text) {
            return m.reply(`✏️ Silakan berikan prompt untuk figurine\nContoh: *.${command} [prompt Anda]*\n\nContoh prompt: "figurine action figure karakter anime dengan pose dinamis"`)
        }

        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

        let media = await q.download()
        let imageUrl = await uploadImage(media)

        const prompt = text

        const apiUrl = `https://api.privatezia.biz.id/api/ai/nano-banana?prompt=${encodeURIComponent(prompt)}&url=${encodeURIComponent(imageUrl)}`
        const res = await fetch(apiUrl)
        const data = await res.json()

        if (!data || !data.result) {
            console.error('❌ API Response:', data)
            throw new Error('Gagal mendapatkan hasil dari API.')
        }

        await conn.sendFile(m.chat, data.result, 'figure.jpg', `✨ *Figurine berhasil dibuat!*`, m)
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })

    } catch (e) {
        console.error('❌ Error:', e)
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
        m.reply(`🚩 Terjadi kesalahan: ${e.message}`)
    }
}

handler.help = ['figure <prompt>']
handler.tags = ['ai']
handler.command = /^(figure|figurine)$/i
handler.register = true
handler.premium = true

module.exports = handler