const fs = require('fs')
const path = require('path')

function resolveMapping(numOrLid) {
  const clean = String(numOrLid || '').replace(/[^0-9]/g, '')
  if (!clean) return {}
  const sessDir = path.resolve(process.cwd(), 'sessions')
  let mappedLid = ''
  let mappedPhone = ''
  try {
    const f1 = path.join(sessDir, `lid-mapping-${clean}.json`)
    if (fs.existsSync(f1)) mappedLid = JSON.parse(fs.readFileSync(f1, 'utf8'))
    const f2 = path.join(sessDir, `lid-mapping-${clean}_reverse.json`)
    if (fs.existsSync(f2)) mappedPhone = JSON.parse(fs.readFileSync(f2, 'utf8'))
  } catch {}
  return { mappedLid, mappedPhone }
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  let target =
    (m.mentionedJid && m.mentionedJid[0]) ||
    (m.quoted && m.quoted.sender) ||
    (text ? text.replace(/[^0-9]/g, '') : '') ||
    m.sender

  if (!target) {
    return m.reply(`Contoh: ${usedPrefix + command} @tag / reply pesan / 628xxx`)
  }

  let rawId = String(target).split('@')[0].replace(/[^0-9]/g, '')
  let isLid = String(target).endsWith('@lid')
  let jid = isLid ? '' : `${rawId}@s.whatsapp.net`
  let lid = isLid ? `${rawId}@lid` : ''

  const { mappedLid, mappedPhone } = resolveMapping(rawId)
  if (!lid && mappedLid) {
    lid = String(mappedLid).includes('@') ? mappedLid : `${mappedLid}@lid`
  }
  if (!jid && mappedPhone) {
    jid = String(mappedPhone).includes('@') ? mappedPhone : `${mappedPhone}@s.whatsapp.net`
  }

  let onWa = null
  if (jid && typeof conn.onWhatsApp === 'function') {
    try {
      const res = await conn.onWhatsApp(jid)
      if (Array.isArray(res) && res[0]) onWa = res[0]
    } catch {}
  }

  if (onWa?.lid && !lid) lid = onWa.lid
  if (onWa?.jid && !jid) jid = onWa.jid

  const nomor = jid ? jid.split('@')[0] : '-'
  const hasil = [
    '*CEK LID & JID*',
    `• Nomor : ${nomor}`,
    `• JID   : ${jid || '-'}`,
    `• LID   : ${lid || '-'}`
  ].join('\n')

  await conn.sendMessage(
    m.chat,
    {
      text: hasil,
      mentions: [jid || lid].filter(Boolean)
    },
    { quoted: m }
  )
}

handler.help = ['ceklid']
handler.tags = ['tools']
handler.command = /^(ceklid)$/i

module.exports = handler
