const fs = require('fs')
const path = require('path')

const resolveTargetFile = (inputPath) => {
    const baseDir = process.cwd()
    const cleaned = String(inputPath || '').trim().replace(/^['"]+|['"]+$/g, '').replace(/^\/+/, '')
    if (!cleaned) return { error: 'Masukkan nama/path file.\nContoh:\n.getcode lib/uploadImage\n.getcode main.js' }

    const resolved = path.resolve(baseDir, cleaned)
    if (!resolved.startsWith(baseDir + path.sep) && resolved !== baseDir) {
        return { error: 'Akses path di luar direktori bot ditolak.' }
    }

    const candidates = [
        resolved,
        `${resolved}.js`,
        `${resolved}.mjs`,
        `${resolved}.cjs`,
        `${resolved}.json`,
        path.join(resolved, 'index.js')
    ]

    for (const candidate of candidates) {
        const inside = candidate.startsWith(baseDir + path.sep) || candidate === baseDir
        if (!inside) continue
        try {
            if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
                return { filePath: candidate, fileName: path.basename(candidate) }
            }
        } catch {}
    }

    return { error: `File tidak ditemukan: ${cleaned}` }
}

const handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) {
        return conn.reply(
            m.chat,
            `Masukkan nama/path file yang ingin diambil.\n\nContoh:\n*${usedPrefix + command} lib/uploadImage*\n*${usedPrefix + command} main.js*`,
            m
        )
    }

    const target = resolveTargetFile(text)
    if (target.error) {
        return conn.reply(m.chat, target.error, m)
    }

    const content = fs.readFileSync(target.filePath, 'utf8')

    return conn.reply(m.chat, `\`\`\`\n${content}\n\`\`\``, m)
}

handler.help = ['getcode <path>']
handler.tags = ['owner']
handler.command = /^(getcode)$/i
handler.rowner = true
handler.owner = true

module.exports = handler