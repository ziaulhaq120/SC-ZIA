const fs = require('fs')
const path = require('path')

function readJsonSafe(filePath) {
  try {
    if (fs.existsSync(filePath)) return JSON.parse(fs.readFileSync(filePath, 'utf8'))
  } catch {}
  return ''
}

function resolveMapping(numOrLid) {
  const clean = String(numOrLid || '').replace(/[^0-9]/g, '')
  if (!clean) return {}
  const sessDir = path.resolve(process.cwd(), 'sessions')
  let mappedLid = readJsonSafe(path.join(sessDir, `lid-mapping-${clean}.json`))
  let mappedPhone = readJsonSafe(path.join(sessDir, `lid-mapping-${clean}_reverse.json`))
  if (typeof mappedLid === 'object' && mappedLid !== null) mappedLid = mappedLid.lid || mappedLid.id || ''
  if (typeof mappedPhone === 'object' && mappedPhone !== null) mappedPhone = mappedPhone.jid || mappedPhone.phoneNumber || mappedPhone.id || ''
  return {
    mappedLid: mappedLid ? String(mappedLid) : '',
    mappedPhone: mappedPhone ? String(mappedPhone) : ''
  }
}

let handler = async (m, { conn, usedPrefix, command }) => {
  if (!m.isGroup) return global.dfail('group', m, conn)

  const metadata = await conn.groupMetadata(m.chat).catch(() => null)
  const participants = Array.isArray(metadata?.participants) ? metadata.participants : []

  if (!participants.length) {
    return m.reply('Gagal mengambil daftar member grup atau grup kosong.')
  }

  const mentions = []
  const rows = []

  participants.forEach((p, idx) => {
    const rawCandidates = [p.id, p.jid, p.lid, p.phoneNumber].filter(Boolean).map(String)

    let jid = ''
    let lid = ''

    for (const item of rawCandidates) {
      if (item.endsWith('@lid') && !lid) lid = item
      else if (item.endsWith('@s.whatsapp.net') && !jid) jid = item
    }

    const baseDigits = (jid || lid || rawCandidates[0] || '').split('@')[0].replace(/[^0-9]/g, '')
    const { mappedLid, mappedPhone } = resolveMapping(baseDigits)

    if (!lid && mappedLid) {
      lid = mappedLid.includes('@') ? mappedLid : `${mappedLid}@lid`
    }
    if (!jid && mappedPhone) {
      jid = mappedPhone.includes('@') ? mappedPhone : `${mappedPhone}@s.whatsapp.net`
    }

    const tagTarget = jid || lid
    if (tagTarget) mentions.push(tagTarget)

    const nomor = jid ? jid.split('@')[0] : '-'
    const tagLabel = tagTarget ? `@${tagTarget.split('@')[0]}` : '-'

    rows.push(
      `${idx + 1}. ${tagLabel}\n` +
      `   • Nomor : ${nomor}\n` +
      `   • JID   : ${jid || '-'}\n` +
      `   • LID   : ${lid || '-'}`
    )
  })

  const header = `*CEK SEMUA LID MEMBER GROUP*\n*Grup:* ${metadata.subject || m.chat}\n*Total Member:* ${participants.length}\n`
  const text = `${header}\n${rows.join('\n\n')}`

  await conn.sendMessage(
    m.chat,
    {
      text,
      mentions
    },
    { quoted: m }
  )
}

handler.help = ['ceklidall']
handler.tags = ['group', 'tools']
handler.command = /^(ceklidall|listlid)$/i
handler.group = true

module.exports = handler
