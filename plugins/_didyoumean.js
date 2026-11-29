// Thanks To Kasan

const didyoumean = require('didyoumean')
const similarity = require('similarity')
const { proto, generateWAMessageFromContent } = require('@adiwajshing/baileys')

const handler = m => m

handler.before = async function (m, { match, conn } = {}) {
  const sock = conn || this
  if (!m || typeof m.text !== 'string' || m.isBaileys) return
  if (!Array.isArray(match) || !Array.isArray(match[0]) || !match[0][0]) return
  const usedPrefix = String(match[0][0])
  const noPrefix = m.text.slice(usedPrefix.length).trim().split(/\s+/)[0]
  if (!noPrefix) return
  const alias = [...new Set(
    Object.values(global.plugins || {})
      .filter(v => v && v.help && !v.disabled)
      .flatMap(v => Array.isArray(v.help) ? v.help : [v.help])
      .map(h => String(h || '').trim().split(/\s+/)[0])
      .filter(Boolean)
  )]
  if (alias.includes(noPrefix)) return
  const mean = didyoumean(noPrefix, alias)
  if (!mean) return
  const cleanCmd = String(mean).trim().split(/\s+/)[0]
  if (!cleanCmd) return
  const sim = similarity(noPrefix, cleanCmd)
  const som = Math.round(sim * 100)
  const senderNum = String(m.sender || '').split('@')[0]
  const sapaan = senderNum ? `@${senderNum}` : (m.pushName || 'Kak')
  const targetCmd = `${usedPrefix}${cleanCmd}`
  const tio = `• Halo ${sapaan} Apakah Anda sedang mencari *${targetCmd}*?\n\n ◦ Nama menu: *${targetCmd}*\n ◦ Kemiripan: *${som}%*`
  const mentions = senderNum ? [m.sender] : []
  try {
    if (proto?.Message?.InteractiveMessage && typeof generateWAMessageFromContent === 'function' && typeof sock.relayMessage === 'function') {
      const msgContent = generateWAMessageFromContent(m.chat, {
        viewOnceMessage: {
          message: {
            messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
            interactiveMessage: proto.Message.InteractiveMessage.create({
              body: proto.Message.InteractiveMessage.Body.create({ text: tio }),
              footer: proto.Message.InteractiveMessage.Footer.create({ text: 'Klik tombol di bawah untuk menjalankan fitur' }),
              nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
                buttons: [{ name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: `Gunakan ${targetCmd}`, id: targetCmd }) }]
              }),
              contextInfo: { mentionedJid: mentions, quotedMessage: m.message }
            })
          }
        }
      }, { quoted: m })
      await sock.relayMessage(m.chat, msgContent.message, { messageId: msgContent.key.id })
      return
    }
  } catch (_) {}
  try {
    await sock.sendMessage(m.chat, { text: tio, mentions }, { quoted: m })
  } catch (err) {
    console.error('didyoumean send err:', err)
  }
}

module.exports = handler
