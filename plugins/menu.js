process.env.TZ = 'Asia/Jakarta'
const axios = require('axios')
const levelling = require('../lib/levelling')

const MENU_AUDIO = 'https://raw.githubusercontent.com/ziaulhaq120/DATABASE/main/audio/menu.mp3'
const MENU_THUMB = 'https://raw.githubusercontent.com/ziaulhaq120/DATABASE/refs/heads/main/menu/menu.jpg'

let arrayMenu = [
    'all', 'ai', 'main', 'downloader', 'database', 'rpg', 'rpgG', 'random', 'sticker', 'advanced',
    'xp', 'fun', 'game', 'github', 'group', 'image', 'nsfw', 'info', 'internet', 'islam', 'kerang',
    'maker', 'news', 'owner', 'voice', 'quotes', 'store', 'stalk', 'shortlink', 'tools', 'anonymous', ''
]

const allTags = {
    'all': 'ALL MENU',
    'ai': 'AI ASSISTANT',
    'main': 'MAIN',
    'downloader': 'DOWNLOADER',
    'database': 'DATABASE',
    'rpg': 'RPG',
    'rpgG': 'RPG GUILD',
    'random': 'RANDOM',
    'sticker': 'STICKER',
    'advanced': 'ADVANCED',
    'xp': 'XP & LEVEL',
    'fun': 'FUN',
    'game': 'GAME',
    'github': 'GITHUB',
    'group': 'GROUP',
    'image': 'IMAGE',
    'nsfw': 'NSFW',
    'info': 'INFO',
    'internet': 'INTERNET',
    'islam': 'ISLAM',
    'kerang': 'KERANG AJAIB',
    'maker': 'MAKER',
    'news': 'NEWS',
    'owner': 'OWNER',
    'voice': 'VOICE CHANGER',
    'quotes': 'QUOTES',
    'store': 'STORE',
    'stalk': 'STALK',
    'shortlink': 'SHORTLINK',
    'tools': 'TOOLS',
    'anonymous': 'ANONYMOUS',
    '': 'NO CATEGORY'
}

const defaultMenu = {
    before: [
        'Halo %name',
        'Selamat datang di *ZIA-MULTIDIVICE*. Silakan pilih kategori perintah yang ingin kamu gunakan.',
        '',
        '╭───「 *SYSTEM INFO* 」',
        '│  Bot      : ZIA-MULTIDIVICE',
        '│  Library  : Baileys',
        '│  Uptime   : %uptime',
        '│  Tanggal  : %date',
        '│  Waktu    : %time',
        '│  Prefix   : [ %p ]',
        '╰────────────'
    ].join('\n'),
    header: '╭───「 *%category* 」',
    body: '│  • %cmd %flags',
    footer: '╰────────────',
    after: [
        '',
        '*Catatan:*',
        'Ketik *%p%cmdName <kategori>* untuk melihat daftar perintah per kategori.',
        'Contoh: *%p%cmdName tools*',
        '',
        '[L] = Limit   [P] = Premium'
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
        let date = d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })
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
                cmdName,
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
            let menuList = `${defaultMenu.before}\n╭───「 *DAFTAR KATEGORI* 」\n`
            for (let tag of arrayMenu) {
                if (tag && allTags[tag]) {
                    menuList += `│  • *${allTags[tag]}*\n`
                }
            }
            menuList += `╰────────────\n${defaultMenu.after}`
            text = replaceVars(menuList)
        } else {
            if (!allTags[teks]) {
                return m.reply(`Kategori "${teks}" tidak tersedia.\nKetik *${_p}${cmdName}* untuk melihat daftar kategori.`)
            }

            let menuCategory = `${defaultMenu.before}\n`
            const tagsToRender = teks === 'all' ? arrayMenu.filter(t => t !== 'all' && allTags[t]) : [teks]

            for (let tag of tagsToRender) {
                let categoryCommands = help.filter(menu => menu.tags && menu.tags.includes(tag))
                if (teks === 'all' && !categoryCommands.length) continue
                menuCategory += defaultMenu.header.replace(/%category/g, allTags[tag]) + '\n'
                for (let menu of categoryCommands) {
                    for (let cmd of menu.help) {
                        let formattedCmd = menu.prefix ? cmd : _p + cmd
                        menuCategory += defaultMenu.body
                            .replace(/%cmd/g, formattedCmd)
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
            console.error('[MENU ERROR]', e.message)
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
