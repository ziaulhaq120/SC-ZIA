let handler = async (m, { conn }) => {

if (!m.isGroup) throw 'Khusus grup'

let g = await conn.groupMetadata(m.chat)
let members = g.participants.map(v => v.id)

let msg = await conn.sendMessage(m.chat, {
text: "🔎 AI mulai scan otak member..."
}, { quoted: m })

let start = Date.now()

while (Date.now() - start < 60000) {

let r = members[Math.floor(Math.random() * members.length)]

let teks = [
"🤖 Scan otak...",
"🧠 Analisis IQ...",
"⚡ Sedikit lagi ketemu...",
"👀 Eh bukan kamu...",
"🔍 Coba cek yang lain..."
]

let txt = teks[Math.floor(Math.random() * teks.length)] + `\nTarget: @${r.split("@")[0]}`

await conn.sendMessage(m.chat, {
edit: msg.key,
text: txt,
mentions: [r]
})

await new Promise(resolve => setTimeout(resolve, 200))

}

let win = members[Math.floor(Math.random() * members.length)]

await conn.sendMessage(m.chat, {
edit: msg.key,
text: `🏆 Setelah scan 1 menit...

Yang paling pinter ternyata:
@${win.split("@")[0]}`,
mentions: [win]
})

}

handler.help = ['sipintar']
handler.tags = ['fun']
handler.command = /^(sipintar)$/i
handler.group = true

module.exports = handler