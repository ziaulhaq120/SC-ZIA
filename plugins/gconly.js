const fs = require('fs')
const path = require('path')

let handler = async (m, { args, usedPrefix, command }) => {
  const cfgPath = path.resolve(process.cwd(), 'config.js')
  const mode = (args[0] || '').toLowerCase()
  if (!['on', 'off', 'true', 'false', '1', '0'].includes(mode)) {
    const status = global.gconly ? 'ON (Khusus Grup)' : 'OFF (Bisa di PC & Grup)'
    return m.reply(`Status *gconly* saat ini: *${status}*\n\nGunakan:\n• ${usedPrefix + command} on — Khusus Grup (tidak bisa di PC)\n• ${usedPrefix + command} off — Bisa di PC & Grup`)
  }
  const isOn = ['on', 'true', '1'].includes(mode)
  global.gconly = isOn
  if (fs.existsSync(cfgPath)) {
    let raw = fs.readFileSync(cfgPath, 'utf8')
    if (/global\.gconly\s*=\s*(true|false)/i.test(raw)) {
      raw = raw.replace(/global\.gconly\s*=\s*(true|false)/gi, `global.gconly = ${isOn}`)
    } else {
      raw = `global.gconly = ${isOn}\n` + raw
    }
    fs.writeFileSync(cfgPath, raw)
  }
  return m.reply(isOn ? '✅ *GCONLY ON* — Bot sekarang khusus Grup (tidak bisa dipakai di PC).' : '✅ *GCONLY OFF* — Bot sekarang bisa dipakai di PC maupun Grup.')
}

handler.help = ['gconly <on/off>']
handler.tags = ['owner']
handler.command = /^(gconly)$/i
handler.owner = true

module.exports = handler
