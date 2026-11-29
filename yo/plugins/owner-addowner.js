const fs = require("fs")
const path = require("path")

const DB_PATH = path.resolve(process.cwd(), "database.json")

function cleanNum(v = "") {
    const item = Array.isArray(v) ? v[0] : v
    const s = String(item || "").trim()
    if (!s) return ""
    if (s.includes("@lid")) {
        const lid = s.split("@")[0].replace(/[^0-9]/g, "")
        return lid ? `${lid}@lid` : ""
    }
    let num = s.split("@")[0].replace(/[^0-9]/g, "")
    if (num.startsWith("0")) num = "62" + num.slice(1)
    return num
}

function toJid(id = "") {
    const clean = cleanNum(id)
    if (!clean) return ""
    return clean.includes("@lid") ? clean : `${clean}@s.whatsapp.net`
}

function readDb() {
    try {
        if (!fs.existsSync(DB_PATH)) {
            const init = { users: {}, chats: {}, stats: {}, msgs: {}, sticker: {}, settings: {}, owners: [] }
            fs.writeFileSync(DB_PATH, JSON.stringify(init, null, 2), "utf8")
            return init
        }
        const raw = JSON.parse(fs.readFileSync(DB_PATH, "utf8"))
        if (!raw || typeof raw !== "object") {
            return { users: {}, chats: {}, stats: {}, msgs: {}, sticker: {}, settings: {}, owners: [] }
        }
        if (!Array.isArray(raw.owners)) raw.owners = []
        raw.owners = [...new Set(raw.owners.map(cleanNum).filter(Boolean))]
        return raw
    } catch {
        return { users: {}, chats: {}, stats: {}, msgs: {}, sticker: {}, settings: {}, owners: [] }
    }
}

function writeDb(dbObj) {
    if (!Array.isArray(dbObj.owners)) dbObj.owners = []
    dbObj.owners = [...new Set(dbObj.owners.map(cleanNum).filter(Boolean))]
    fs.writeFileSync(DB_PATH, JSON.stringify(dbObj, null, 2), "utf8")
    if (global.db && global.db.data) {
        global.db.data.owners = [...dbObj.owners]
    }
    return dbObj.owners
}

function getAllOwnerIds() {
    const dbOwners = readDb().owners
    const cfgOwners = Array.isArray(global.owner) ? global.owner.map(cleanNum).filter(Boolean) : []
    return [...new Set([...cfgOwners, ...dbOwners])]
}

function applyOwners() {
    const list = getAllOwnerIds()
    if (global.db && global.db.data) {
        global.db.data.owners = [...list]
    }
    if (!Array.isArray(global.owner)) global.owner = []
    const mapExisting = new Set(
        global.owner.map((item) => cleanNum(Array.isArray(item) ? item[0] : item)).filter(Boolean)
    )
    for (const id of list) {
        if (!mapExisting.has(id)) {
            global.owner.push([id, "Added Owner", true])
            mapExisting.add(id)
        }
        const jid = toJid(id)
        if (jid && global.db && global.db.data && global.db.data.users && global.db.data.users[jid]) {
            global.db.data.users[jid].owner = true
        }
    }
    return list
}

const send = (conn, m, text, mentions = []) => conn.sendMessage(m.chat, { text, ...(mentions.length ? { contextInfo: { mentionedJid: mentions } } : {}) }, { quoted: m })

applyOwners()

let handler = async (m, { conn, text, usedPrefix, command, isROwner, isOwner }) => {
    applyOwners()
    const cmd = String(command || "").toLowerCase()

    if (cmd === "listowner" || cmd === "ownerlist") {
        const list = applyOwners()
        if (!list.length) return send(conn, m, "Belum ada owner terdaftar.")
        const jids = list.map(toJid).filter(Boolean)
        const mentions = jids.filter((jid) => jid !== conn.user?.jid)
        const rows = await Promise.all(list.map(async (id) => {
            const jid = toJid(id)
            const num = id.replace(/@lid$/i, "")
            if (isOwner || isROwner) return `├ @${num}`
            let name = num
            try { name = (conn.getName && await conn.getName(jid)) || num } catch { name = num }
            if (name && typeof name === 'object') name = name.name || name.verifiedName || name.notify || num
            name = String(name || num)
            return `│ ${name}`
        }))
        const caption = `┌〔 Daftar Owner 〕\n${rows.join("\n")}\n└────`
        return send(conn, m, caption, mentions)
    }

    let raw = ""
    if (m.mentionedJid && m.mentionedJid.length) raw = m.mentionedJid[0]
    else if (m.quoted && m.quoted.sender) raw = m.quoted.sender
    else if (text) raw = text.trim().split(/\s+/)[0]

    const targetId = cleanNum(raw)
    if (!targetId) {
        return send(conn, m, `Contoh:\n${usedPrefix}${command} 6281234567890\natau reply / tag user`)
    }

    const dbObj = readDb()

    if (cmd === "addowner") {
        if (!dbObj.owners.includes(targetId)) {
            dbObj.owners.push(targetId)
            writeDb(dbObj)
        }
        applyOwners()
        const targetJid = toJid(targetId)
        const mentionTag = targetId.replace(/@lid$/i, "")
        return send(conn, m, `@${mentionTag} berhasil di-add jadi owner dan disimpan ke *database.json*.`, targetJid ? [targetJid] : [])
    }

    if (cmd === "delowner") {
        dbObj.owners = dbObj.owners.filter((x) => x !== targetId)
        writeDb(dbObj)
        if (Array.isArray(global.owner)) {
            global.owner = global.owner.filter((item) => cleanNum(Array.isArray(item) ? item[0] : item) !== targetId)
        }
        return send(conn, m, `🗑️ *${targetId}* dihapus dari \`owners\` di *database.json*.`)
    }
}

handler.help = ["addowner <nomor/tag>", "delowner <nomor/tag>", "listowner"]
handler.tags = ["owner"]
handler.command = /^(addowner|delowner|listowner|ownerlist)$/i
handler.owner = false

handler.before = async () => {
    applyOwners()
}

module.exports = handler
