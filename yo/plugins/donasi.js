let handler = async (m, { conn, participants }) => {

let caption = `💖 *DONASI BOT*

bantu donasi untuk kita bayar server bot.
> donasi kalian sangat berarti bagi kami

sekian terimakasih 🙏`

let mentions = participants ? participants.map(u => u.id) : []

await conn.sendMessage(m.chat, {
image: {
url: "https://raw.githubusercontent.com/ziaulhaq120/DATABASE/refs/heads/main/donasi/qr_ID1025369267378_03.02.25_173860145_1738601454674.jpeg"
},
caption: caption,
mentions: mentions
}, { quoted: m })

}

handler.help = ['donasi']
handler.tags = ['info']
handler.command = /^(donasi|donate)$/i
handler.limit = false
handler.group = true

module.exports = handler