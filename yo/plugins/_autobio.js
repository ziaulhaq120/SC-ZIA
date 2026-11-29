let autobioTimer = null
let autobioConn = null

module.exports = {
  before: async function all() {
    if (!global.autobio || autobioTimer) return false
    autobioConn = this
    autobioTimer = setInterval(async () => {
      if (!global.autobio || !autobioConn?.updateProfileStatus) return
      const uptime = process.uptime() * 1000
      const bio = `🤖 Aktif Selama: ${clockString(uptime)} | 💌 by: ${wm}`
      await autobioConn.updateProfileStatus(bio).catch(() => {})
    }, 60000)
    autobioTimer.unref?.()
    return false
  }
}

function clockString(ms) {
  let h = isNaN(ms) ? '--' : Math.floor(ms / 3600000);
  let m = isNaN(ms) ? '--' : Math.floor(ms / 60000) % 60;
  let s = isNaN(ms) ? '--' : Math.floor(ms / 1000) % 60;
  return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':');
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}
