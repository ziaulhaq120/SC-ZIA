let fetch = require('node-fetch')

let timeout = 100000
let poin = 500
let handler = async (m, { conn, usedPrefix }) => {
  conn.tebakkalimat = conn.tebakkalimat || {}
  let id = m.chat

  // Jika masih ada soal aktif di chat ini, batalkan
  if (conn.tebakkalimat[id]) {
    conn.reply(m.chat, 'Masih ada soal belum terjawab di chat ini', conn.tebakkalimat[id][0])
    throw false
  }

  // Ambil data soal dari Betabotz (mengembalikan array)
  let src = await (await fetch(`https://api.betabotz.eu.org/api/game/tebakkalimat?apikey=Btz-zia`)).json()
  if (!Array.isArray(src) || src.length === 0) {
    throw '⚠️ Gagal mengambil soal dari API.'
  }

  // Pilih soal secara acak dari array
  let json = src[Math.floor(Math.random() * src.length)]

  // Susun caption soal
  let caption = `
${json.soal}

┌─⊷ *SOAL*
▢ Timeout *${(timeout / 1000).toFixed(2)} detik*
▢ Ketik ${usedPrefix}tela untuk bantuan
▢ Bonus: ${poin} Kredit sosial
▢ *Balas/REPLY soal ini untuk menjawab*
└──────────────
`.trim()

  // Simpan state soal di memori
  conn.tebakkalimat[id] = [
    await conn.reply(m.chat, caption, m),
    json, // object yang berisi { soal, jawaban }
    poin,
    setTimeout(() => {
      if (conn.tebakkalimat[id]) {
        conn.reply(m.chat, `⏰ Waktu habis!\nJawabannya adalah *${json.jawaban}*`, conn.tebakkalimat[id][0])
        delete conn.tebakkalimat[id]
      }
    }, timeout)
  ]
}

handler.help = ['tebakkalimat']
handler.tags = ['game']
handler.command = /^tebakkalimat$/i
handler.register = false
handler.group = true

module.exports = handler