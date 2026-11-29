let timeout = 100000
let poin = 10000

let handler = async (m, { conn, usedPrefix }) => {
  conn.tebakgambar = conn.tebakgambar || {}
  let id = m.chat

  if (id in conn.tebakgambar) {
    conn.reply(m.chat, 'Masih ada soal belum terjawab di chat ini', conn.tebakgambar[id][0])
    throw false
  }

  try {
    let res = await fetch('https://api.alvianuxio.eu.org/api/games/tebakgambar?apikey=au-qrmoYTz3')
    let data = await res.json()

    if (!data || !data.data || !data.data.response) throw 'Gagal mengambil soal, coba lagi!'
    
    let json = data.data.response

    let caption = `
≡ *GAME TEBAK GAMBAR*

┌─⊷ *SOAL*
▢ Penjelasan: *${json.deskripsi}*
▢ Timeout: *${(timeout / 1000).toFixed(2)} detik*
▢ Bonus: *${poin} money*
▢ Ketik *${usedPrefix}hint* untuk bantuan
▢ *REPLY* pesan ini untuk menjawab
└──────────────
    `.trim()

    conn.tebakgambar[id] = [
      await conn.sendMessage(m.chat, { image: { url: json.img }, caption }, { quoted: m }),
      json, poin,
      setTimeout(() => {
        if (conn.tebakgambar[id]) {
          conn.reply(m.chat, `Waktu habis!\nJawabannya adalah *${json.jawaban}*`, conn.tebakgambar[id][0])
          delete conn.tebakgambar[id]
        }
      }, timeout)
    ]
  } catch (err) {
    console.error(err)
    throw 'Gagal mengambil soal, coba lagi!'
  }
}

handler.help = ['tebakgambar']
handler.tags = ['game']
handler.command = /^tebakgambar$/i
handler.limit = false
handler.group = true

module.exports = handler