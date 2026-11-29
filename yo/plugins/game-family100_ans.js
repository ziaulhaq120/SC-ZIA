const similarity = require('similarity')
const threshold = 0.72

function normalizeAnswer(str) {
  return String(str || '').toLowerCase().replace(/[^\w\s-]/g, ' ').replace(/\s+/g, ' ').trim()
}

function getMentionJids(sock, text) {
  if (typeof sock?.parseMention === 'function') return sock.parseMention(text)
  const matches = [...String(text || '').matchAll(/@(\d{5,})/g)]
  return [...new Set(matches.map((x) => `${x[1]}@s.whatsapp.net`))]
}

function findRoom(ctx, chatId) {
  const stores = [ctx?.game, ctx?.family100, global?.game, global?.family100, global?.db?.data?.game].filter(Boolean)
  const keys = [`family100_${chatId}`, chatId]
  for (const store of stores) {
    for (const k of keys) {
      if (store && store[k] && Array.isArray(store[k].jawaban)) return { store, key: k, room: store[k] }
    }
  }
  return null
}

function getQuotedMsgId(m) {
  const q = m?.quoted?.key?.id || m?.msg?.contextInfo?.stanzaId || m?.message?.extendedTextMessage?.contextInfo?.stanzaId || ''
  return String(q || '').trim()
}

function isReplyToGame(m, room) {
  const qId = getQuotedMsgId(m)
  if (!qId) return false
  const validIds = [room?.msg?.key?.id, room?.msg?.id, room?.lastMsgId].filter(Boolean).map(String)
  if (validIds.includes(qId)) return true
  const qText = String(m?.quoted?.text || m?.msg?.contextInfo?.quotedMessage?.conversation || m?.msg?.contextInfo?.quotedMessage?.extendedTextMessage?.text || '')
  return Boolean(room?.soal && qText.includes(String(room.soal).slice(0, 24)))
}

module.exports = {
  async before(m, { conn } = {}) {
    const sock = conn || this
    if (!m || !m.text || m.isBaileys) return true
    const rawText = m.text.trim()
    if (/^[./#!](family100|f100)\b/i.test(rawText)) return true
    const found = findRoom(this, m.chat) || findRoom(sock, m.chat)
    if (!found) return true
    const { store, key, room } = found
    if (!isReplyToGame(m, room)) return true
    if (!Array.isArray(room.terjawab)) room.terjawab = Array.from(room.jawaban, () => false)
    const text = normalizeAnswer(rawText)
    if (!text) return true
    const reward = Number(room.winScore ?? room.rewardAmount ?? 1000)

    if (text === 'nyerah' || text === 'surrender') {
      const allAnswers = room.jawaban.map((j, i) => `(${i + 1}) ${j}`).join('\n')
      if (room.timeout) clearTimeout(room.timeout)
      delete store[key]
      await sock.sendMessage(m.chat, { text: `Permainan berakhir karena menyerah.\n\nJawaban yang benar:\n${allAnswers}` }, { quoted: room.msg || m })
      return true
    }

    const normalizedList = room.jawaban.map((j) => normalizeAnswer(j))
    let index = normalizedList.indexOf(text)
    if (index < 0) {
      const remaining = normalizedList.map((ans, idx) => ({ ans, idx, score: similarity(ans, text) })).filter((item) => !room.terjawab[item.idx])
      const best = remaining.sort((a, b) => b.score - a.score)[0]
      if (best && best.score >= threshold) {
        await m.reply('Dikit lagi!')
      } else {
        await m.reply('*Salah!*')
      }
      return true
    }

    if (room.terjawab[index]) return true
    room.terjawab[index] = m.sender

    if (global.db?.data?.users) {
      if (!global.db.data.users[m.sender]) global.db.data.users[m.sender] = { money: 0, exp: 0, limit: 10 }
      global.db.data.users[m.sender].money = (Number(global.db.data.users[m.sender].money) || 0) + reward
    }

    const isWin = room.jawaban.every((_, i) => Boolean(room.terjawab[i]))
    let caption = `*Soal:* ${room.soal}\n\nTerdapat *${room.jawaban.length}* jawaban`
    if (room.jawaban.some((v) => String(v).includes(' '))) caption += `\n(beberapa jawaban terdapat spasi)`
caption += `\n_Reply soal ini untuk menjawab (ketik *nyerah* untuk menyerah)_`
    if (isWin) caption += `\n*SEMUA JAWABAN TERJAWAB*\nSelamat, Anda telah menjawab semua jawaban dengan benar!`
    caption += `\n` + room.jawaban.map((jawaban, idx) => { if (!room.terjawab[idx]) return null; const tag = typeof room.terjawab[idx] === 'string' && room.terjawab[idx].includes('@') ? ` @${room.terjawab[idx].split('@')[0]}` : ''; return `(${idx + 1}) ${jawaban}${tag}` }).filter(Boolean).join('\n')
    caption += `\n\n+${reward} Money tiap jawaban benar`

    const sent = await sock.sendMessage(m.chat, { text: caption.trim(), contextInfo: { mentionedJid: getMentionJids(sock, caption) } }, { quoted: m })
    room.msg = sent
    room.lastMsgId = sent?.key?.id || sent?.id || room.lastMsgId
    if (isWin) { if (room.timeout) clearTimeout(room.timeout); delete store[key] }
    return true
  }
}
