const fs = require('fs')
const path = require('path')

const restartFlagPath = path.resolve(process.cwd(), 'tmp/restart-notify.json')

if (!global.__restartNotifyWatcher) {
    global.__restartNotifyWatcher = setInterval(async () => {
        try {
            if (!fs.existsSync(restartFlagPath)) return
            const sock = global.conn || global.client
            if (!sock || !sock.user || typeof sock.sendMessage !== 'function') return
            const raw = fs.readFileSync(restartFlagPath, 'utf8')
            fs.unlinkSync(restartFlagPath)
            const info = JSON.parse(raw)
            if (info && info.chat) {
                await sock.sendMessage(info.chat, { text: `✅ Bot berhasil di-restart!` }).catch(() => {})
            }
        } catch {}
    }, 2000)
    if (typeof global.__restartNotifyWatcher.unref === 'function') {
        global.__restartNotifyWatcher.unref()
    }
}

const handler = async (m) => {
    fs.mkdirSync(path.dirname(restartFlagPath), { recursive: true })
    fs.writeFileSync(restartFlagPath, JSON.stringify({
        chat: m.chat,
        time: Date.now()
    }), 'utf8')
    await m.reply('♻️ Sedang merestart bot, mohon tunggu sebentar...')
    setTimeout(() => {
        process.exit(0)
    }, 1000)
}

handler.help = ['restart']
handler.tags = ['owner']
handler.command = /^(restart|r)$/i
handler.rowner = true

module.exports = handler
