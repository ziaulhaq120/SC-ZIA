module.exports = {
  before: async function all(m) {
    // AUTORESET_FIXED_V3
    try {
      if (!global.db || !global.db.data || !global.db.data.users) return
      if (!global.db.data.stats) global.db.data.stats = {}
      const jakarta = new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' })
      const current = new Date(jakarta)
      const todayKey = current.getFullYear() + '-' + String(current.getMonth()+1).padStart(2,'0') + '-' + String(current.getDate()).padStart(2,'0')
      if (current.getHours() !== 0 || current.getMinutes() !== 0) return
      if (global.db.data.stats.lastResetDate === todayKey) return

      let resetCount = 0
      let skipCount = 0
      const TARGET = 100
      for (const [user, data] of Object.entries(global.db.data.users)) {
        if (!data || typeof data !== 'object') continue
        if (Number(data.limit) < TARGET) {
          data.limit = TARGET
          resetCount++
        } else {
          skipCount++
        }
      }
      global.db.data.stats.lastResetDate = todayKey
      console.log(`[AUTORESET LIMIT] ${current.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} | reset=${resetCount} skip=${skipCount} target=${TARGET}`)

      if (resetCount > 0) {
        const conn = this || global.conn
        if (conn && typeof conn.sendMessage === 'function') {
          try {
            await conn.sendMessage('120363355409359253@g.us', {
              text: `*AUTORESET LIMIT HARIAN*\n\nWaktu: ${current.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}\nUser direset (limit < ${TARGET}): ${resetCount}\nUser limit >= ${TARGET} (tidak direset): ${skipCount}\n\nLimit user di bawah ${TARGET} telah direset menjadi ${TARGET}.`
            })
            console.log('[AUTORESET] Notif terkirim ke grup')
          } catch (err) {
            console.error('[AUTORESET] Gagal kirim notif:', err.message)
          }
        } else {
          console.log('[AUTORESET] conn tidak tersedia, notif dilewati')
        }
      }
    } catch (e) {
      console.error('[AUTORESET ERROR]', e.message)
    }
  }
}
