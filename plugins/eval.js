const util = require('util')

let handler = async (m, { conn, text }) => {
    if (!text) return conn.reply(m.chat, '⚙️ Masukkan kode JavaScript yang ingin dieksekusi.', m)

    try {
        let sock = conn
        let msgKey = m.key

        const result = await Promise.race([
            (async () => {
                let code = text.trim()
                if (!/return\s+/i.test(code) && !code.includes(';')) code = 'return ' + code
                let evaled = await eval(`(async () => { ${code} })()`)
                
                // otomatis ubah ArrayBuffer ke Buffer
                if (evaled instanceof ArrayBuffer) evaled = Buffer.from(evaled)
                return evaled
            })(),
            new Promise((_, reject) => setTimeout(() => reject(new Error('⏰ Timeout 5000ms')), 5000))
        ])

        // === kirim hasil ===
        if (Buffer.isBuffer(result)) {
            let mime = await detectBufferType(result)
            if (mime.startsWith('image/')) {
                await conn.sendMessage(m.chat, { image: result, caption: '✅ *Buffer Gambar*' }, { quoted: m })
            } else if (mime.startsWith('video/')) {
                await conn.sendMessage(m.chat, { video: result, caption: '✅ *Buffer Video*' }, { quoted: m })
            } else if (mime.startsWith('audio/')) {
                await conn.sendMessage(m.chat, { audio: result, mimetype: mime, ptt: false }, { quoted: m })
            } else {
                await conn.sendMessage(m.chat, { document: result, fileName: 'output.bin', mimetype: mime }, { quoted: m })
            }
        } else if (typeof result === 'object' && result !== null) {
            await conn.reply(m.chat, `✅ *Hasil Eval (Object):*\n\n${JSON.stringify(result, null, 2)}`, m)
        } else if (typeof result === 'string') {
            await conn.reply(m.chat, `✅ *Hasil Eval (String):*\n\n${result}`, m)
        } else {
            await conn.reply(m.chat, '✅ *Kode berhasil dijalankan tanpa output.*', m)
        }

    } catch (e) {
        await conn.reply(m.chat, `❌ *Error Eval:*\n\n${e.message}`, m)
    }
}

// fungsi deteksi buffer sederhana
async function detectBufferType(buffer) {
    const header = buffer.toString('hex', 0, 4)
    if (header.startsWith('ffd8')) return 'image/jpeg'
    if (header.startsWith('89504e47')) return 'image/png'
    if (header.startsWith('47494638')) return 'image/gif'
    if (header.startsWith('00000020')) return 'video/mp4'
    if (header.startsWith('494433')) return 'audio/mpeg'
    return 'application/octet-stream'
}

handler.help = ['eval <kode>']
handler.tags = ['tools']
handler.command = /^eval$/i
handler.rowner = true

module.exports = handler