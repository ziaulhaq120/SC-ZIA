process.env.TZ = 'Asia/Jakarta'
const fs = require('fs')
const path = require('path')
const axios = require('axios')
const moment = require('moment-timezone')
const levelling = require('../lib/levelling')

const MENU_AUDIO = 'https://raw.githubusercontent.com/ziaulhaq120/DATABASE/main/audio/menu.mp3'
const MENU_THUMB = 'https://raw.githubusercontent.com/ziaulhaq120/DATABASE/refs/heads/main/menu/menu.jpg'

let arrayMenu = [
    'all','ai','main','downloader','database','rpg','rpgG','random','sticker','advanced',
    'xp','fun','game','github','group','image','nsfw','info','internet','islam','kerang',
    'maker','news','owner','voice','quotes','store','stalk','shortlink','tools','anonymous',''
]

const allTags = {
    'all': '✨ ALL MENU', 'ai': '🤖 AI', 'main': '📋 MAIN', 'downloader': '⬇️ DOWNLOADER', 'database': '🗄️ DATABASE', 'rpg': '⚔️ RPG', 'rpgG': '🏰 RPG GUILD', 'random': '🎲 RANDOM', 'sticker': '🎨 STICKER', 'advanced': '⚙️ ADVANCED', 'xp': '📊 XP', 'fun': '🎮 FUN', 'game': '🎯 GAME', 'github': '🐙 GITHUB', 'group': '👥 GROUP', 'image': '🖼️ IMAGE', 'nsfw': '🔞 NSFW', 'info': 'ℹ️ INFO', 'internet': '🌐 INTERNET', 'islam': '🕌 ISLAM', 'kerang': '🐚 KERANG AJAIB', 'maker': '🎬 MAKER', 'news': '📰 NEWS', 'owner': '👑 OWNER', 'voice': '🎤 VOICE CHANGER', 'quotes': '💭 QUOTES', 'store': '🏪 STORE', 'stalk': '🔍 STALK', 'shortlink': '🔗 SHORTLINK', 'tools': '🛠️ TOOLS', 'anonymous': '🕵️ ANONYMOUS', '': '📁 NO CATEGORY'
}

const defaultMenu = {
    before: `
Hai 👋 %name
Saya adalah bot *ZIA-MULTIDIVICE* yang dirancang untuk membantu kamu dalam berbagai hal di media sosial. Terima kasih telah menggunakannya! 🌟

┌  ◦ *Library*: Baileys
│  ◦ *Function*: Assistant
│
│  ◦ ⏱️ *Uptime* : %uptime
│  ◦ 📅 *Tanggal* : %date
│  ◦ ⏰ *Waktu* : %time
└  ◦ 📌 *Prefix* : [ %p ]
`.trimStart(),
    header: '┌  ◦ %category',
    body: '│  ◦ %cmd %islimit %isPremium',
    footer: '└  ',
    after: `
📌 *Note*: Ketik .menu <category> untuk melihat menu spesifik
💡 *Contoh*: .menu tools

Ⓛ = Limit | Ⓟ = Premium`
}

let handler = async (m, { conn, usedPrefix: _p, args = [], command }) => {
    try {
        if (!global.db.data.users[m.sender]) {
            global.db.data.users[m.sender] = { exp: 0, limit: 10, level: 1, role: 'Beginner', name: '', registered: false }
        }

        let { exp, limit, level, role } = global.db.data.users[m.sender]
        let { min, xp, max } = levelling.xpRange(level, global.multiplier)
        let name = `@${m.sender.split('@')[0]}`
        let teks = (args[0] || '').toLowerCase().trim()

        let d = new Date(new Date + 3600000)
        let locale = 'id'
        let date = d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })
        let time = d.toLocaleTimeString(locale, { hour: 'numeric', minute: 'numeric', second: 'numeric' })
        let _uptime = process.uptime() * 1000
        let uptime = clockString(_uptime)

        let help = Object.values(global.plugins).filter(plugin => !plugin.disabled).map(plugin => ({
            help: Array.isArray(plugin.help) ? plugin.help : [plugin.help],
            tags: Array.isArray(plugin.tags) ? plugin.tags : [plugin.tags],
            prefix: 'customPrefix' in plugin, limit: plugin.limit, premium: plugin.premium, enabled: !plugin.disabled,
        })).filter(plugin => plugin.help && plugin.help.length && plugin.help[0])

        const replaceVars = (str) => {
            let replace = { '%': '%', p: _p, uptime, name, date, time }
            return str.replace(new RegExp(`%(${Object.keys(replace).join('|')})`, 'g'), (_, key) => '' + replace[key])
        }

        let text = ''

        if (!teks) {
            let menuList = `${defaultMenu.before}\n\n┌  ◦ *📋 DAFTAR MENU*\n`
            for (let tag of arrayMenu) {
                if (tag && allTags[tag]) menuList += `│  ◦ ${_p}menu ${tag} → ${allTags[tag]}\n`
            }
            menuList += `└  \n${defaultMenu.after}`
            text = replaceVars(menuList)
        } else {
            if (!allTags[teks]) return m.reply(`❌ Menu "${teks}" tidak tersedia.\n📋 Silakan ketik ${_p}menu.`)
            let menuCategory = defaultMenu.before + '\n\n'
            if (teks === 'all') {
                for (let tag of arrayMenu) {
                    if (tag !== 'all' && allTags[tag]) {
                        let categoryCommands = help.filter(menu => menu.tags && menu.tags.includes(tag))
                        if (!categoryCommands.length) continue
                        menuCategory += defaultMenu.header.replace(/%category/g, allTags[tag]) + '\n'
                        for (let menu of categoryCommands) {
                            for (let cmd of menu.help) {
                                menuCategory += defaultMenu.body.replace(/%cmd/g, menu.prefix ? cmd : _p + cmd).replace(/%islimit/g, menu.limit ? 'Ⓛ' : '').replace(/%isPremium/g, menu.premium ? 'Ⓟ' : '') + '\n'
                            }
                        }
                        menuCategory += defaultMenu.footer + '\n'
                    }
                }
            } else {
                menuCategory += defaultMenu.header.replace(/%category/g, allTags[teks]) + '\n'
                let categoryCommands = help.filter(menu => menu.tags && menu.tags.includes(teks))
                for (let menu of categoryCommands) {
                    for (let cmd of menu.help) {
                        menuCategory += defaultMenu.body.replace(/%cmd/g, menu.prefix ? cmd : _p + cmd).replace(/%islimit/g, menu.limit ? 'Ⓛ' : '').replace(/%isPremium/g, menu.premium ? 'Ⓟ' : '') + '\n'
                    }
                }
                menuCategory += defaultMenu.footer + '\n'
            }
            menuCategory += '\n' + defaultMenu.after
            text = replaceVars(menuCategory)
        }

        // ===== KIRIM GAMBAR + CAPTION =====
        try {
            await conn.sendMessage(m.chat, { image: { url: MENU_THUMB }, caption: text, mentions: [m.sender] }, { quoted: m })
        } catch (e) {
            console.error("Gagal kirim gambar menu:", e.message)
            await m.reply(text)
        }

        // ===== KIRIM AUDIO (GARIS ORANYE / BUKAN VOICE NOTE) =====
        try {
            let audioRes = await axios.get(MENU_AUDIO, { responseType: 'arraybuffer' })
            let audioBuffer = Buffer.from(audioRes.data, 'utf-8')

            await conn.sendMessage(m.chat, {
                audio: audioBuffer,
                mimetype: 'audio/mp4', 
                ptt: false, // <--- INI KUNCI UNTUK AUDIO GARIS ORANYE
                fileName: 'menu.mp3'
            }, { quoted: m })
            
        } catch (e) {
            console.error("Gagal kirim audio menu:", e.message)
        }

    } catch (e) {
        conn.reply(m.chat, '❌ Maaf, menu sedang error', m)
        console.error(e)
    }
}

handler.help = ['menu']
handler.tags = ['main']
handler.command = /^(menu|help)$/i 
handler.exp = 3
handler.limit = 5
handler.register = true

module.exports = handler

function clockString(ms) {
    if (isNaN(ms)) return '--'
    let h = Math.floor(ms / 3600000)
    let m = Math.floor(ms / 60000) % 60
    let s = Math.floor(ms / 1000) % 60
    return [h, m, s].map(v => v.toString().padStart(2, 0)).join(':')
}