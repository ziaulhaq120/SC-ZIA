process.env.TZ = 'Asia/Jakarta'
const axios = require('axios')
const levelling = require('../lib/levelling')

const MENU_AUDIO = 'https://raw.githubusercontent.com/ziaulhaq120/DATABASE/main/audio/menu.mp3'
const MENU_THUMB = 'https://raw.githubusercontent.com/ziaulhaq120/DATABASE/refs/heads/main/menu/menu.jpg'

function toSmallCaps(str = '') {
    const normal = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
    const small = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ'
    return String(str).replace(/[a-zA-Z]/g, (ch) => {
        const idx = normal.indexOf(ch)
        return idx !== -1 ? small[idx] : ch
    })
}

const arrayMenu = [
    'all', 'ai', 'main', 'downloader', 'database', 'rpg', 'rpgG', 'random', 'sticker', 'advanced',
    'xp', 'fun', 'game', 'github', 'group', 'image', 'nsfw', 'info', 'internet', 'islam', 'kerang',
    'maker', 'news', 'owner', 'voice', 'quotes', 'store', 'stalk', 'shortlink', 'tools', 'anonymous', ''
]

const allTags = {
    'all': 'all',
    'ai': 'ai',
    'main': 'main',
    'downloader': 'downloader',
    'database': 'database',
    'rpg': 'rpg',
    'rpgG': 'rpgG',
    'random': 'random',
    'sticker': 'sticker',
    'advanced': 'advanced',
    'xp': 'xp',
    'fun': 'fun',
    'game': 'game',
    'github': 'github',
    'group': 'group',
    'image': 'image',
    'nsfw': 'nsfw',
    'info': 'info',
    'internet': 'internet',
    'islam': 'islam',
    'kerang': 'kerang',
    'maker': 'maker',
    'news': 'news',
    'owner': 'owner',
    'voice': 'voice',
    'quotes': 'quotes',
    'store': 'store',
    'stalk': 'stalk',
    'shortlink': 'shortlink',
    'tools': 'tools',
    'anonymous': 'anonymous',
    '': 'uncategorized'
}

const defaultMenu = {
    before: [
        `${toSmallCaps('Halo')} %name`,
        `${toSmallCaps('Selamat datang di')} *ZIA-MULTIDIVICE*. ${toSmallCaps('Silakan pilih kategori perintah yang ingin kamu gunakan.')}`,
        '',
        `╭───「 *${toSmallCaps('SYSTEM INFO')}* 」`,
        `│  ${toSmallCaps('Bot')}      : ZIA-MULTIDIVICE`,
        `│  ${toSmallCaps('Library')}  : Baileys`,
        `│  ${toSmallCaps('Uptime')}   : %uptime`,
        `│  ${toSmallCaps('Tanggal')}  : %date`,
        `│  ${toSmallCaps('Waktu')}    : %time`,
        `│  ${toSmallCaps('Prefix')}   : [ %p ]`,
        '╰────────────'
    ].join('\n'),
    header: '╭───「 *%category* 」',
    body: '│  • %cmd %flags',
    footer: '╰────────────',
    after: [
        '',
        `*${toSmallCaps('Catatan')}:*`,
        `${toSmallCaps('Ketik')} *%p%cmdName <${toSmallCaps('kategori')}>* ${toSmallCaps('untuk melihat daftar perintah per kategori.')}`,
        `${toSmallCaps('Contoh')}: *%p%cmdName ai*`,
        '',
        `[L] = ${toSmallCaps('Limit')}   [P] = ${toSmallCaps('Premium')}`
    ].join('\n')
}

let handler = async (m, { conn, usedPrefix: _p = '.', args = [], command = 'menu' }) => {
    try {
        if (!global.db) global.db = { data: { users: {} } }
        if (!global.db.data) global.db.data = { users: {} }
        if (!global.db.data.users) global.db.data.users = {}

        if (!global.db.data.users[m.sender]) {
            global.db.data.users[m.sender] = { exp: 0, limit: 10, level: 1, role: 'Beginner', name: '', registered: false }
        }

        let name = `@${String(m.sender || '').split('@')[0]}`
        let teks = String(args[0] || '').toLowerCase().trim()

        let d = new Date(Date.now() + 3600000)
        let locale = 'id'
        let date = toSmallCaps(d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }))
        let time = d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        let uptime = clockString(process.uptime() * 1000)

        const pluginsObj = global.plugins || {}
        let help = Object.values(pluginsObj)
            .filter(plugin => plugin && !plugin.disabled)
            .map(plugin => ({
                help: Array.isArray(plugin.help) ? plugin.help : (plugin.help ? [plugin.help] : []),
                tags: Array.isArray(plugin.tags) ? plugin.tags : (plugin.tags ? [plugin.tags] : []),
                prefix: 'customPrefix' in plugin,
                limit: plugin.limit,
                premium: plugin.premium,
            }))
            .filter(plugin => plugin.help.length && plugin.help[0])

        const cmdName = command || 'menu'

        const replaceVars = (str) => {
            let replace = {
                '%': '%',
                p: _p,
                cmdName: toSmallCaps(cmdName),
                uptime,
                name,
                date,
                time
            }
            return String(str).replace(new RegExp(`%(${Object.keys(replace).join('|')})`, 'g'), (_, key) => String(replace[key]))
        }

        const formatFlags = (menu) => {
            let flags = []
            if (menu.limit) flags.push('[L]')
            if (menu.premium) flags.push('[P]')
            return flags.join(' ')
        }

        let text = ''

        if (!teks) {
            let menuList = `${defaultMenu.before}\n╭───「 *${toSmallCaps('DAFTAR MENU')}* 」\n`
            for (let tag of arrayMenu) {
                if (tag && allTags[tag]) {
                    menuList += `│  • ${toSmallCaps(`menu ${allTags[tag]}`)}\n`
                }
            }
            menuList += `╰────────────\n${defaultMenu.after}`
            text = replaceVars(menuList)
        } else {
            if (!Object.prototype.hasOwnProperty.call(allTags, teks)) {
                return m.reply(`${toSmallCaps(`Kategori "${teks}" tidak tersedia.`)}\n${toSmallCaps('Ketik')} *${_p}${cmdName}* ${toSmallCaps('untuk melihat daftar menu.')}`)
            }

            let menuCategory = `${defaultMenu.before}\n`
            const tagsToRender = teks === 'all'
                ? arrayMenu.filter(t => t !== 'all' && Object.prototype.hasOwnProperty.call(allTags, t))
                : [teks]

            for (let tag of tagsToRender) {
                let categoryCommands = help.filter(menu => Array.isArray(menu.tags) && menu.tags.includes(tag))
                if (teks === 'all' && !categoryCommands.length) continue
                menuCategory += defaultMenu.header.replace(/%category/g, toSmallCaps(`menu ${allTags[tag]}`)) + '\n'
                for (let menu of categoryCommands) {
                    for (let cmd of menu.help) {
                        let rawCmd = menu.prefix ? cmd : _p + cmd
                        menuCategory += defaultMenu.body
                            .replace(/%cmd/g, toSmallCaps(rawCmd))
                            .replace(/%flags/g, formatFlags(menu))
                            .trimEnd() + '\n'
                    }
                }
                menuCategory += defaultMenu.footer + '\n'
            }
            menuCategory += defaultMenu.after
            text = replaceVars(menuCategory)
        }

        try {
            await conn.sendMessage(
                m.chat,
                { image: { url: MENU_THUMB }, caption: text, mentions: [m.sender] },
                { quoted: m }
            )
        } catch (e) {
            console.error('[MENU IMAGE ERROR]', e.message)
            await m.reply(text)
        }

        try {
            let audioRes = await axios.get(MENU_AUDIO, { responseType: 'arraybuffer', timeout: 30000 })
            let audioBuffer = Buffer.from(audioRes.data)
            await conn.sendMessage(
                m.chat,
                {
                    audio: audioBuffer,
                    mimetype: 'audio/mp4',
                    ptt: false,
                    fileName: 'menu.mp3'
                },
                { quoted: m }
            )
        } catch (e) {
            console.error('[MENU AUDIO ERROR]', e.message)
        }
    } catch (e) {
        console.error('[MENU ERROR]', e)
        await m.reply(`Maaf, menu error: ${e.message}`)
    }
}

handler.help = ['menu']
handler.tags = ['main']
handler.command = /^menu$/i
handler.exp = 3

module.exports = handler

function clockString(ms) {
    if (isNaN(ms)) return '--'
    let h = Math.floor(ms / 3600000)
    let m = Math.floor(ms / 60000) % 60
    let s = Math.floor(ms / 1000) % 60
    return [h, m, s].map(v => String(v).padStart(2, '0')).join(':')
}
