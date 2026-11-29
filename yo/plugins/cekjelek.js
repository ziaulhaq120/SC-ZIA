let handler = async (m, { conn }) => {
  let user = m.mentionedJid[0] || m.sender

  // cek owner
  let isOwner = global.owner.some(v => 
    v.replace(/[^0-9]/g, '') + '@s.whatsapp.net' === user
  )

  let persen

  if (isOwner) {
    persen = [1, 2][Math.floor(Math.random() * 2)]
  } else {
    persen = Math.floor(Math.random() * 101)
  }

  let hasil = `🪞 *CEK KEJELEKAN*

👤 Target: @${user.split('@')[0]}
💀 Tingkat kejelekan: *${persen}%*

${persen <= 10 
? '😇 Masih aman, ganteng/cantik dikit'
: persen <= 40
? '🙂 Lumayan lah, masih bisa diselamatkan'
: persen <= 70
? '😐 Hmm... butuh filter dikit'
: persen <= 90
? '💀 Waduh... parah juga'
: '☠️ Fix no debat 😭'
}`

  await conn.sendMessage(m.chat, {
    text: hasil,
    mentions: [user]
  }, { quoted: m })
}

handler.help = ['cekjelek @tag']
handler.tags = ['fun']
handler.command = /^(cekjelek)$/i

module.exports = handler