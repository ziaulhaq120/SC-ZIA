let PhoneNumber = require('awesome-phonenumber')
let levelling = require('../lib/levelling')
const { createHash } = require('crypto')

let handler = async (m, { conn }) => {

  let who

  if (m.mentionedJid && m.mentionedJid.length > 0) {
    who = m.mentionedJid[0]
  } else if (m.quoted && m.quoted.sender) {
    who = m.quoted.sender
  } else {
    who = m.sender
  }

  if (!global.db.data.users[who]) {
    throw 'Pengguna tidak ada di database'
  }

  let pp = 'https://telegra.ph/file/32ffb10285e5482b19d89.jpg'
  try {
    pp = await conn.profilePictureUrl(who, 'image')
  } catch {}

  let user = global.db.data.users[who]
  let {
    name, pasangan, limit, exp, money, bank,
    lastclaim, premium, 
    registered, regTime, age, level, role
  } = user

  let about = (await conn.fetchStatus(who).catch(() => ({}))).status || ''
  let now = Date.now()
  let { min, xp, max } = levelling.xpRange(level, global.multiplier)
  let sn = createHash('md5').update(who).digest('hex')
  let jodoh = pasangan ? `Berpacaran @${pasangan.split('@')[0]}` : 'Jomblo'

  // ✅ FUNGSI FORMAT TANGGAL
  function formatDate(timestamp) {
    if (!timestamp || timestamp < 1000000000) return null
    const date = new Date(timestamp)
    const day = date.getDate().toString().padStart(2, '0')
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const year = date.getFullYear()
    return `${day}/${month}/${year}`
  }

  // ✅ CEK SEMUA FIELD PREMIUM EXPIRY
  let premiumExpiry = null
  
  // Coba cek berbagai kemungkinan field
  if (user.premiumDate && user.premiumDate > 1000000000) {
    premiumExpiry = user.premiumDate
    console.log('📌 Using premiumDate:', premiumExpiry)
  } else if (user.premiumTime && user.premiumTime > 1000000000) {
    premiumExpiry = user.premiumTime
    console.log('📌 Using premiumTime:', premiumExpiry)
  } else if (user.expired && user.expired > 1000000000) {
    premiumExpiry = user.expired
    console.log('📌 Using expired:', premiumExpiry)
  } else if (user.premium_expired && user.premium_expired > 1000000000) {
    premiumExpiry = user.premium_expired
    console.log('📌 Using premium_expired:', premiumExpiry)
  } else {
    console.log('⚠️ No valid premium expiry found!')
  }

  // ✅ FUNGSI MENDAPATKAN SISA WAKTU
  function getPremiumRemaining() {
    if (!user.premium) return 'Not premium'
    if (!premiumExpiry) return 'No expiry date'
    
    let remaining = premiumExpiry - now
    
    if (remaining <= 0) {
      return 'Expired'
    }
    
    let days = Math.floor(remaining / (24 * 60 * 60 * 1000))
    let hours = Math.floor((remaining % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000))
    let minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000))
    
    if (days > 30) {
      let months = Math.floor(days / 30)
      let remainingDays = days % 30
      return `${months} bulan ${remainingDays} hari`
    } else if (days > 0) {
      return `${days} hari ${hours} jam`
    } else if (hours > 0) {
      return `${hours} jam ${minutes} menit`
    } else {
      return `${minutes} menit`
    }
  }

  // ✅ FUNGSI MENDAPATKAN TANGGAL EXPIRED
  function getExpiryDate() {
    if (!user.premium) return '-'
    if (!premiumExpiry) return 'Tidak ada data'
    
    let dateStr = formatDate(premiumExpiry)
    if (!dateStr) return 'Data tidak valid'
    
    let remaining = premiumExpiry - now
    if (remaining <= 0) {
      return `${dateStr} (Sudah expired)`
    } else {
      return dateStr
    }
  }

  // ✅ TAMPILKAN INFO PREMIUM
  let premiumInfo = ''
  if (user.premium) {
    if (premiumExpiry) {
      premiumInfo = `⏰ Remaining: ${getPremiumRemaining()}\n📅 Expires: ${getExpiryDate()}`
    } else {
      premiumInfo = `⏰ Remaining: No data\n📅 Expires: Periksa file addprem.js`
    }
  } else {
    premiumInfo = `⏰ Remaining: -\n📅 Expires: -`
  }

  let str = `
┌─⊷ *PROFILE*
👤 Username: @${who.split('@')[0]} ${registered ? '(' + name + ')' : ''}
👥 About: ${about || '-'}
🏷 Status: ${jodoh}
📞 Number: ${PhoneNumber('+' + who.replace('@s.whatsapp.net', '')).getNumber('international')}
🔢 Serial Number: ${sn}
🔗 Link: https://wa.me/${who.split('@')[0]}
👥 Umur: ${registered ? age : '-'}
└──────────────

┌─⊷ *PROFILE RPG*
▢ XP: ${exp} (${exp - min}/${xp})
▢ Level: ${level}
▢ Role: ${role}
▢ Limit: ${limit}
▢ Money: ${money}
└──────────────

┌─⊷ *STATUS PREMIUM*
📑 Registered: ${registered ? 'Yes (' + formatDate(regTime) + ')' : 'No'}
🌟 Premium: ${user.premium ? '✅ Yes' : '❌ No'}
${premiumInfo}
└──────────────
`.trim()

  await conn.sendFile(
    m.chat,
    pp,
    'pp.jpg',
    str,
    m,
    false,
    { contextInfo: { mentionedJid: conn.parseMention(str) } }
  )
}

handler.help = ['profile2', 'profile2 @user']
handler.tags = ['info']
handler.command = /^profile2$/i
handler.limit = true
handler.group = true

module.exports = handler