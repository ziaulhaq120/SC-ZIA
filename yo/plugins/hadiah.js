let handler = async (m, { conn }) => {

let user = global.db.data.users[m.sender]

if (!user.lastHadiah) user.lastHadiah = 0
if (!global.db.data.hadiah) global.db.data.hadiah = { premiumToday: 0, lastReset: Date.now() }

let now = Date.now()

// reset premium harian
if (now - global.db.data.hadiah.lastReset > 86400000) {
global.db.data.hadiah.premiumToday = 0
global.db.data.hadiah.lastReset = now
}

// cooldown 30 menit
let cooldown = 1800000
if (now - user.lastHadiah < cooldown) {
let sisa = cooldown - (now - user.lastHadiah)
let menit = Math.floor(sisa / 60000)
let detik = Math.floor((sisa % 60000) / 1000)
throw `⏳ Kamu sudah membuka hadiah.\nCoba lagi dalam ${menit}m ${detik}s`
}

user.lastHadiah = now

let hadiah = ["limit", "exp", "money", "premium"]

let msg = await conn.sendMessage(m.chat, {
text: "🎉 Membuka kotak hadiah..."
}, { quoted: m })

let start = Date.now()

while (Date.now() - start < 30000) {

let h = hadiah[Math.floor(Math.random() * hadiah.length)]

let teks = [
"🎲 Mengacak hadiah...",
"🔎 Memilih hadiah terbaik...",
"👀 Menentukan hadiah..."
]

await conn.sendMessage(m.chat, {
edit: msg.key,
text: `${teks[Math.floor(Math.random() * teks.length)]}
👤 Pemilik hadiah: @${m.sender.split("@")[0]}
🎁 Mungkin: ${h}`,
mentions: [m.sender]
})

await new Promise(r => setTimeout(r, 300))
}

// menentukan hadiah akhir
let reward

// premium dibatasi
if (global.db.data.hadiah.premiumToday >= 3) {
reward = hadiah[Math.floor(Math.random() * 3)] // tanpa premium
} else {
reward = hadiah[Math.floor(Math.random() * hadiah.length)]
}

let textHadiah = ""

if (reward === "limit") {
user.limit += 10
textHadiah = "🎁 Limit +10"
}

if (reward === "exp") {
user.exp += 500
textHadiah = "⭐ XP +500"
}

if (reward === "money") {
user.money += 500
textHadiah = "💰 Money +500"
}

if (reward === "premium") {
global.db.data.hadiah.premiumToday++
user.premium = true
user.premiumTime = (user.premiumTime || 0) + 86400000
textHadiah = "👑 Premium 1 Hari"
}

await conn.sendMessage(m.chat, {
edit: msg.key,
text: `🎉 Kotak hadiah terbuka!

👤 Pemenang: @${m.sender.split("@")[0]}
🎁 Hadiah kamu: ${textHadiah}`,
mentions: [m.sender]
})

}

handler.help = ['hadiah']
handler.tags = ['game']
handler.command = /^(hadiah)$/i
handler.limit = false

module.exports = handler