var { totalmem, freemem, cpus } = require('os')
var os = require('os')
var util = require('util')
var osu = require('node-os-utils')
var { performance } = require('perf_hooks')
var { sizeFormatter } = require('human-readable')
var format = sizeFormatter({
  std: 'JEDEC',
  decimalPlaces: 2,
  keepTrailingZeroes: false,
  render: (literal, symbol) => `${literal} ${symbol}B`,
})

var handler = async (m, { conn }) => {
  var old = performance.now()
  const chats = Object.entries(conn.chats).filter(
    ([id, data]) => id && data.isChats,
  )
  const groupsIn = chats.filter(([id]) => id.endsWith('@g.us'))
  const used = process.memoryUsage()
  const cpus = os.cpus().map((cpu) => {
    cpu.total = Object.keys(cpu.times).reduce(
      (last, type) => last + cpu.times[type],
      0,
    )
    return cpu
  })
  
  const cpu = cpus.reduce(
    (last, cpu, _, { length }) => {
      last.total += cpu.total
      last.speed += cpu.speed / length
      last.times.user += cpu.times.user
      last.times.nice += cpu.times.nice
      last.times.sys += cpu.times.sys
      last.times.idle += cpu.times.idle
      last.times.irq += cpu.times.irq
      return last
    },
    {
      speed: 0,
      total: 0,
      times: {
        user: 0,
        nice: 0,
        sys: 0,
        idle: 0,
        irq: 0,
      },
    },
  )
  
  var _muptime
  if (process.send) {
    process.send('uptime')
    _muptime =
      (await new Promise((resolve) => {
        process.once('message', resolve)
        setTimeout(resolve, 1000)
      })) * 1000
  }
  var muptime = clockString(_muptime)
  var cpux = osu.cpu
  var cpuCore = cpux.count()
  var drive = osu.drive
  var mem = osu.mem
  var netstat = osu.netstat
  var HostN = osu.os.hostname()
  var OS = osu.os.platform()
  var cpuModel = cpux.model()

  var d = new Date(new Date() + 3600000)
  var locale = 'id'
  var weeks = d.toLocaleDateString(locale, { weekday: 'long' })
  var dates = d.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  var times = d.toLocaleTimeString(locale, {
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  })
  
  await m.reply('_Testing speed..._')
  
  let maxim = `*ᴘ ɪ ɴ ɢ*
${Math.round(performance.now() - old)} ms
${(performance.now() - old).toFixed(2)} ms

*ʀ ᴜ ɴ ᴛ ɪ ᴍ ᴇ*
${muptime}

*ᴄ ʜ ᴀ ᴛ s*
• ${groupsIn.length} Group Chats
• ${groupsIn.length} Groups Joined
• 0 Groups Left
• ${chats.length - groupsIn.length} Personal Chats
• ${chats.length} Total Chats

*s ᴇ ʀ ᴠ ᴇ ʀ*
🛑 RAM: ${format(totalmem() - freemem())} / ${format(totalmem())}
🔵 FREE RAM: ${format(freemem())}
🔴 CPU TYPE: ${os.cpus()[0]?.model || 'Unknown'}
🔢 CPU CORES: ${cpus.length} Core(s)
🔭 PLATFORM: ${os.platform()}
🧿 SERVER: ${os.hostname()}
💻 OS: ${OS}
⏰ TIME SERVER: ${times}

\`NODEJS MEMORY USAGE\`
${Object.keys(used).map(key => `${key.padEnd(12)}: ${format(used[key])}`).join('\n')}

${cpus[0] ? `
\`CPU INFO\`
*${cpus[0].model.trim()}*
${Object.keys(cpus[0].times).map(type =>
    `${type.padEnd(6)}: ${(100 * cpus[0].times[type] / cpus[0].total).toFixed(2)}%`
  ).join('\n')}

\`CPU Core(s) Usage (${cpus.length} Core CPU)\`
${cpus.map((cpu, i) =>
    `${i + 1}. ${cpu.model.trim()}
${Object.keys(cpu.times).map(type =>
      `- ${type.padEnd(6)}: ${(100 * cpu.times[type] / cpu.total).toFixed(2)}%`
    ).join('\n')}`
  ).join('\n\n')}` : ''}`

  // ===== KIRIM FOTO BIASA + CAPTION =====
  try {
    await conn.sendMessage(m.chat, {
      image: { url: 'https://telegra.ph/file/ec8cf04e3a2890d3dce9c.jpg' },
      caption: maxim,
      mentions: [m.sender]
    }, { quoted: m })
  } catch (e) {
    console.error("Gagal kirim gambar:", e.message)
    // Jika gambar dari URL gagal dimuat, kirim teksnya saja
    await conn.sendMessage(m.chat, { text: maxim, mentions: [m.sender] }, { quoted: m })
  }
}

handler.help = ['ping', 'speed']
handler.tags = ['info']
handler.command = /^(ping|speed|pong|ingfo)$/i
module.exports = handler

function clockString(ms) {
  if (isNaN(ms) || !ms) return '0D 0H 0M 0S'
  var d = Math.floor(ms / 86400000)
  var h = Math.floor(ms / 3600000) % 24
  var m = Math.floor(ms / 60000) % 60
  var s = Math.floor(ms / 1000) % 60
  return `${d}D ${h}H ${m}M ${s}S`
}