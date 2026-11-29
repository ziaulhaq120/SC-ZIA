let fetch = require('node-fetch')
let winScore = 1000
const gameTime = 3 * 60 * 1000

async function handler(m, { conn } = {}) {
  const sock = conn || this
  this.game = this.game ? this.game : {}
  let id = 'family100_' + m.chat
  if (id in this.game) {
    this.reply(m.chat, 'Masih ada kuis yang belum terjawab di chat ini', this.game[id].msg)
    throw false
  }
  let src = await (await fetch('https://raw.githubusercontent.com/BochilTeam/database/master/games/family100.json')).json()
  let json = src[Math.floor(Math.random() * src.length)]
  let caption = `
  *Soal:* ${json.soal}

  Terdapat *${json.jawaban.length}* jawaban${json.jawaban.find(v => v.includes(' ')) ? `
  (beberapa jawaban terdapat spasi)
  ` : ''}
  _Reply soal ini untuk menjawab (ketik *nyerah* untuk menyerah)_
  _Waktu: 3 menit_

  +${winScore} Money tiap jawaban benar
  `.trim()
  const sentMsg = await m.reply(caption)
  const timeout = setTimeout(() => {
    const room = this.game && this.game[id]
    if (!room) return
    const allAnswers = (room.jawaban || []).map((j, i) => `(${i + 1}) ${j}`).join('\n')
    delete this.game[id]
    sock.sendMessage(m.chat, { text: `⏰ Waktu habis (3 menit)!\n\nJawaban yang benar:\n${allAnswers}` }, { quoted: room.msg || sentMsg }).catch(() => {})
  }, gameTime)
  this.game[id] = {
    id,
    msg: sentMsg,
    ...json,
    terjawab: Array.from(json.jawaban, () => false),
    winScore,
    timeout,
  }
}
handler.help = handler.command = ['family100']
handler.tags = ['game']
handler.limit = true
handler.group = true
handler.game = true
module.exports = handler
