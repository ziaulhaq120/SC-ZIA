let handler = async (m, { conn, text, usedPrefix }) => {
  
  function msToDate(ms) {
    if (!ms || ms < Date.now()) return "EXPIRED"
    
    let remaining = ms - Date.now()
    let days = Math.floor(remaining / (24 * 60 * 60 * 1000))
    let hours = Math.floor((remaining % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000))
    let minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000))
    
    if (days > 0) {
      return `${days} Hari ${hours} Jam`
    } else if (hours > 0) {
      return `${hours} Jam ${minutes} Menit`
    } else {
      return `${minutes} Menit`
    }
  }

  function formatDate(timestamp) {
    if (!timestamp || timestamp < 1000000000) return 'TIDAK ADA DATA'
    let date = new Date(timestamp)
    let day = date.getDate().toString().padStart(2, '0')
    let month = (date.getMonth() + 1).toString().padStart(2, '0')
    let year = date.getFullYear()
    return `${day}/${month}/${year}`
  }

  function getExpiryData(user) {
    let expiryTime = user.premiumDate || user.premiumTime || user.expired || 0
    
    if (!expiryTime || expiryTime < 1000000000) {
      return {
        hasData: false,
        date: 'TIDAK ADA DATA',
        remaining: 'PERMANENT?'
      }
    }
    
    return {
      hasData: true,
      date: formatDate(expiryTime),
      remaining: msToDate(expiryTime),
      raw: expiryTime
    }
  }

  let users = global.db.data.users
  let premList = []
  let now = Date.now()
  
  for (let jid in users) {
    if (users[jid].premium) {
      let expiryData = getExpiryData(users[jid])
      premList.push({
        jid: jid,
        name: users[jid].name || jid.replace(/@.+/, ''),
        ...expiryData
      })
    }
  }

  premList.sort((a, b) => {
    if (a.hasData && b.hasData) return b.raw - a.raw
    if (a.hasData && !b.hasData) return -1
    if (!a.hasData && b.hasData) return 1
    return 0
  })

  let premText = ""
  premList.forEach((user, index) => {
    premText += `\n${index + 1}. @${user.jid.replace(/@.+/, '')}`
    premText += `\n   📅 Expired: ${user.date}`
    premText += `\n   ⏰ Sisa: ${user.remaining}`
    premText += `\n   ─────────────────────`
  })

  let aktif = premList.filter(v => v.hasData && v.raw > now).length
  let expired = premList.filter(v => !v.hasData || v.raw <= now).length

  let caption = `❏ *TOTAL PREMIUM* : ${premList.length} user\n`
  caption += `❏ *AKTIF* : ${aktif} user\n`
  caption += `❏ *EXPIRED/NO DATA* : ${expired} user\n`
  caption += `❏ *Ingin Upgrade Premium?*\n`
  caption += `Ketik *${usedPrefix}owner*\n\n`
  caption += `┌─⊷ *DAFTAR PREMIUM USER*\n`
  caption += premText || "   Belum ada user premium"
  caption += `\n└──────────────`

  return conn.reply(m.chat, caption, m, { 
    contextInfo: { 
      mentionedJid: premList.map(v => v.jid) 
    } 
  })
}

handler.help = ['listpremium']
handler.tags = ['info']
handler.command = /^(listpremium|premiumlist|listprem|premlist)$/i
handler.limit = true
module.exports = handler