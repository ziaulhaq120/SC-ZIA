let handler = m => m

handler.before = m => {
  let db = global.db.data
  let user = db.users[m.sender]

  if (user?.afk > -1) {
    m.reply(
      `Kamu berhenti AFK${user.afkReason ? ' setelah ' + user.afkReason : ''}
Selama ${clockString(Date.now() - user.afk)}`
    )
    user.afk = -1
    user.afkReason = ''
  }

  let jids = [
    ...(m.mentionedJid || []),
    ...(m.quoted ? [m.quoted.sender] : [])
  ]

  jids = [...new Set(jids)]

  for (let jid of jids) {
    let target = db.users[jid]
    if (!target || target.afk < 0) continue

    let now = Date.now()
    if (target.afkLastReply && now - target.afkLastReply < 60000) continue
    target.afkLastReply = now

    let name = '@' + jid.split('@')[0]
    let reason = target.afkReason || 'tanpa alasan'

    m.reply(
      `Jangan tag ${name}!
Dia sedang AFK dengan alasan ${reason}
Selama ${clockString(now - target.afk)}`,
      null,
      { mentions: [jid] }
    )
  }

  return true
}

module.exports = handler

function clockString(ms) {
  let h = Math.floor(ms / 3600000)
  let m = Math.floor(ms / 60000) % 60
  let s = Math.floor(ms / 1000) % 60
  return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':')
}