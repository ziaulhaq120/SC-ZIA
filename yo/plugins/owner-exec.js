const util = require('util')

class CustomArray extends Array {
    constructor(...args) {
        if (typeof args[0] === 'number') return super(Math.min(args[0], 10000))
        return super(...args)
    }
}

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor

const handler = async (m, context = {}) => {
    const conn = context.conn || this
    const args = Array.isArray(context.args) ? context.args : []
    const groupMetadata = context.groupMetadata

    if (!(context.isROwner || context.isOwner)) {
        await conn.reply(m.chat, 'Perintah ini hanya dapat digunakan oleh _*OWWNER!1!1!*_', m)
        return
    }

    const rawText = typeof m.text === 'string' ? m.text : String(context.text || '')
    const prefixMatch = rawText.match(/^(?:=>|>)[	 ]*/)
    let code = String(context.noPrefix == null ? '' : context.noPrefix).trim()

    const parserPrefix = context.match && context.match[0] && context.match[0][0]
    const usedPrefix = typeof parserPrefix === 'string' && parserPrefix
        ? parserPrefix
        : prefixMatch && prefixMatch[0]
    if (!code && usedPrefix && rawText.startsWith(usedPrefix)) {
        code = rawText.slice(usedPrefix.length).trim()
    }
    if (!code && typeof context.text === 'string') code = context.text.trim()

    if (!code) {
        return conn.reply(m.chat, 'Masukkan kode JavaScript setelah tanda >\nContoh: > 1 + 1', m)
    }

    const isSingleExpression = !/[;\n]/.test(code) &&
        !/^\s*(return|throw|if|for|while|switch|try|const|let|var|function|class)\b/.test(code)
    if (isSingleExpression && !/^\s*return\b/.test(code)) code = `return (${code})`

    let output
    try {
        const fn = new AsyncFunction(
            'print', 'm', 'handler', 'require', 'conn', 'Array',
            'process', 'args', 'groupMetadata', 'module', 'exports', 'argument',
            code
        )

        let printCount = 0
        output = await fn.call(
            conn,
            (...values) => {
                if (++printCount <= 15) return conn.reply(m.chat, util.format(...values), m)
            },
            m,
            handler,
            require,
            conn,
            CustomArray,
            process,
            args,
            groupMetadata,
            { exports: {} },
            {},
            [conn, context]
        )
    } catch (error) {
        const detail = error && error.stack ? `\n\n${String(error.stack).split('\n').slice(0, 5).join('\n')}` : ''
        return conn.reply(m.chat, `${error.message || error}${detail}`, m)
    }

    if (Buffer.isBuffer(output)) {
        return conn.sendMessage(m.chat, {
            document: output,
            fileName: 'output.bin',
            mimetype: 'application/octet-stream'
        }, { quoted: m })
    }

    let formatted = typeof output === 'string'
        ? output
        : (typeof output === 'undefined'
            ? util.format(output)
            : util.inspect(output, {
                depth: 5,
                maxArrayLength: 100,
                breakLength: 100
            }))
    if (formatted.length > 60000) formatted = formatted.slice(0, 60000) + '\n...[dipotong]'
    return conn.reply(m.chat, formatted, m)
}

handler.help = ['> <kode>', '=> <kode>']
handler.tags = ['advanced']
handler.customPrefix = /^(?:=>|>)[	 ]*/
handler.command = /(?:)/i
handler.rowner = true
handler.owner = true
handler.mods = false
handler.premium = false
handler.group = false
handler.private = false
handler.admin = false
handler.botAdmin = false

module.exports = handler