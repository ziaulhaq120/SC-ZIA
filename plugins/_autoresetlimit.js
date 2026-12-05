// AUTORESET_FIXED_V4
let intervalStarted = false;

module.exports = {
  before: async function all(m) {
    try {
      if (!global.db || !global.db.data || !global.db.data.users) return
      if (!global.db.data.stats) global.db.data.stats = {}

      // Jalankan pengecekan setiap menit di background (hanya 1x)
      if (!intervalStarted) {
        intervalStarted = true
        setInterval(async () => {
          try {
            const jakarta = new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' })
            const current = new Date(jakarta)
            const todayKey = current.getFullYear() + '-' + String(current.getMonth()+1).padStart(2,'0') + '-' + String(current.getDate()).padStart(2,'0')
            
            if (current.getHours() === 0 && current.getMinutes() === 0) {
              if (global.db.data.stats.lastResetDate === todayKey) return
              let resetCount = 0
              const TARGET = 100
              for (const [user, data] of Object.entries(global.db.data.users)) {
                if (!data || typeof data !== 'object') continue
                if (Number(data.limit) < TARGET) {
                  data.limit = TARGET
                  resetCount++
                }
              }
              global.db.data.stats.lastResetDate = todayKey
              if (resetCount > 0) {
                console.log(`[AUTORESET BACKGROUND] ${resetCount} user direset ke ${TARGET}`)
                const conn = global.conn
                if (conn && typeof conn.sendMessage === 'function') {
                  await conn.sendMessage('120363355409359253@g.us', {
                    text: `*AUTORESET LIMIT HARIAN*\n\nWaktu: ${current.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}\nUser direset: ${resetCount}\n\nLimit user di bawah ${TARGET} telah direset menjadi ${TARGET}.`
                  }).catch(() => {})
                }
              }
            }
          } catch (e) {}
        }, 60000) // Cek setiap 1 menit (60.000 ms)
      }
    } catch (e) {}
  }
}
