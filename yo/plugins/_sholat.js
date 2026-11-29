const fetch = require("node-fetch")

let autoSholatDB = {}

function cleanTime(waktu) {
  return waktu.split(':').slice(0,2).join(':')
}

async function getJadwalSholat(kota = "bireuen") {
  try {
    const today = new Date()
    const year = today.getFullYear()
    const month = (today.getMonth() + 1).toString().padStart(2, '0')
    const day = today.getDate().toString().padStart(2, '0')
    
    const res = await fetch(`https://api.myquran.com/v2/sholat/jadwal/${kota}/${year}/${month}/${day}`)
    const json = await res.json()
    
    if (!json.status || !json.data) {
      throw new Error('Gagal mengambil jadwal sholat')
    }
    
    const jadwal = json.data.jadwal
    
    return {
      imsak: cleanTime(jadwal.imsak),
      subuh: cleanTime(jadwal.subuh),
      terbit: cleanTime(jadwal.terbit),
      dhuhr: cleanTime(jadwal.dzuhur),
      ashar: cleanTime(jadwal.ashar),
      maghrib: cleanTime(jadwal.maghrib),
      isya: cleanTime(jadwal.isya),
      tanggal: jadwal.tanggal,
      hijriah: jadwal.tanggal,
      gregorian: `${jadwal.tanggal}`
    }
  } catch (error) {
    console.error('Error mengambil jadwal:', error)
    return null
  }
}

let handler = async (m, { conn, text, command, usedPrefix, participants }) => {
  let id = m.chat
  if (!m.isGroup) return m.reply('❌ Perintah ini hanya untuk grup!')
  
  if (!autoSholatDB[id]) {
    autoSholatDB[id] = {
      active: false,
      kota: "bireuen",
      lastSent: {}
    }
  }
  
  const args = text.split(' ')
  const subCommand = args[0]?.toLowerCase()
  
  const memberMentions = participants.map(a => a.id)
  
  if (subCommand === 'on' || subCommand === 'enable' || subCommand === '1') {
    if (autoSholatDB[id].active) {
      return m.reply('❌ Auto sholat sudah aktif di grup ini!')
    }
    
    autoSholatDB[id].active = true
    autoSholatDB[id].kota = "bireuen"
    
    const jadwal = await getJadwalSholat("bireuen")
    if (jadwal) {
      const info = `
✅ *Auto Sholat Diaktifkan* untuk grup ini!
📍 *Wilayah:* Bireuen

⏰ *Jadwal Sholat Hari Ini:*
━━━━━━━━━━━━━━━━
🌅 Imsak: ${jadwal.imsak} WIB
🌄 Subuh: ${jadwal.subuh} WIB
☀️ Terbit: ${jadwal.terbit} WIB
🕛 Dzuhur: ${jadwal.dhuhr} WIB
🌆 Ashar: ${jadwal.ashar} WIB
🌇 Maghrib: ${jadwal.maghrib} WIB
🌃 Isya: ${jadwal.isya} WIB
━━━━━━━━━━━━━━━━
📅 ${jadwal.gregorian}

Bot akan mengirim notifikasi setiap waktu sholat tiba.
      `.trim()
      
      await conn.sendMessage(id, { 
        text: info,
        mentions: memberMentions
      }, { quoted: m })
    } else {
      await conn.sendMessage(id, { 
        text: '✅ Auto sholat diaktifkan untuk wilayah Bireuen',
        mentions: memberMentions
      }, { quoted: m })
    }
    
  } else if (subCommand === 'off' || subCommand === 'disable' || subCommand === '0') {
    if (!autoSholatDB[id].active) {
      return m.reply('❌ Auto sholat sudah nonaktif di grup ini!')
    }
    
    autoSholatDB[id].active = false
    await conn.sendMessage(id, { 
      text: '✅ Auto sholat dinonaktifkan untuk grup ini',
      mentions: memberMentions
    }, { quoted: m })
    
  } else if (subCommand === 'status' || subCommand === 'cek') {
    const status = autoSholatDB[id].active ? '✅ AKTIF' : '❌ NONAKTIF'
    const jadwal = await getJadwalSholat("bireuen")
    
    let reply = `
📊 *STATUS AUTO SHOLAT*
━━━━━━━━━━━━━━━━
🆔 Grup: ${m.chat}
📍 Wilayah: Bireuen
📌 Status: ${status}

${jadwal ? `⏰ *Jadwal Hari Ini:*
━━━━━━━━━━━━━━━━
🌅 Imsak: ${jadwal.imsak} WIB
🌄 Subuh: ${jadwal.subuh} WIB
☀️ Terbit: ${jadwal.terbit} WIB
🕛 Dzuhur: ${jadwal.dhuhr} WIB
🌆 Ashar: ${jadwal.ashar} WIB
🌇 Maghrib: ${jadwal.maghrib} WIB
🌃 Isya: ${jadwal.isya} WIB
━━━━━━━━━━━━━━━━
📅 ${jadwal.gregorian}` : '❌ Gagal mengambil jadwal'}
    `.trim()
    
    await conn.sendMessage(id, { 
      text: reply,
      mentions: memberMentions
    }, { quoted: m })
    
  } else {
    let menu = `
🕌 *AUTO SHOLAT - BIREUEN*
━━━━━━━━━━━━━━━━
📌 *Penggunaan:*
• ${usedPrefix}sholat on - Aktifkan auto sholat
• ${usedPrefix}sholat off - Nonaktifkan auto sholat
• ${usedPrefix}sholat status - Cek status

⏰ *Notifikasi akan dikirim:*
• Imsak
• Subuh
• Dzuhur
• Ashar
• Maghrib
• Isya

📍 *Wilayah:* Bireuen (Aceh)
━━━━━━━━━━━━━━━━

_Tag motion untuk semua member_
    `.trim()
    
    await conn.sendMessage(id, { 
      text: menu,
      mentions: memberMentions
    }, { quoted: m })
  }
}

handler.help = ['sholat']
handler.tags = ['group']
handler.command = /^(sholat)$/i
handler.group = true

module.exports = handler

let __autoSholatCache = null
let __autoSholatCacheDate = ''
let __autoSholatLoading = false

async function __refreshAutoSholatCache() {
  if (__autoSholatLoading) return
  __autoSholatLoading = true
  try {
    const jadwal = await getJadwalSholat('bireuen')
    if (jadwal) {
      __autoSholatCache = jadwal
      __autoSholatCacheDate = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' })
    }
  } catch (e) {
    console.error('[AUTO SHOLAT CACHE]', e.message || e)
  } finally {
    __autoSholatLoading = false
  }
}

module.exports.before = async function (m, { conn, participants }) {
  const id = m.chat
  if (!m.isGroup || !autoSholatDB[id]?.active) return false

  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' })
  if (!__autoSholatCache || __autoSholatCacheDate !== today) {
    // Ambil jadwal di background; jangan menahan respons command/pesan grup.
    __refreshAutoSholatCache().catch(() => {})
    return false
  }

  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }))
  const timeNow = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const state = autoSholatDB[id]
  state.lastSent = state.lastSent || {}

  const items = [
    { waktu: __autoSholatCache.imsak, nama: 'Imsak', emoji: '🌅', pesan: 'Waktu Imsak telah tiba. Segera berhenti makan sahur.' },
    { waktu: __autoSholatCache.subuh, nama: 'Subuh', emoji: '🌄', pesan: 'Waktu Subuh telah tiba. Dirikanlah sholat.' },
    { waktu: __autoSholatCache.dhuhr, nama: 'Dzuhur', emoji: '🕛', pesan: 'Waktu Dzuhur telah tiba. Dirikanlah sholat.' },
    { waktu: __autoSholatCache.ashar, nama: 'Ashar', emoji: '🌆', pesan: 'Waktu Ashar telah tiba. Dirikanlah sholat.' },
    { waktu: __autoSholatCache.maghrib, nama: 'Maghrib', emoji: '🌇', pesan: 'Waktu Maghrib telah tiba. Dirikanlah sholat.' },
    { waktu: __autoSholatCache.isya, nama: 'Isya', emoji: '🌃', pesan: 'Waktu Isya telah tiba. Dirikanlah sholat.' }
  ]

  const item = items.find(x => x.waktu === timeNow && state.lastSent[x.nama] !== x.waktu)
  if (!item) return false

  // Tandai dulu agar pesan grup yang datang bersamaan tidak mengirim duplikat.
  state.lastSent[item.nama] = item.waktu
  const caption = `${item.emoji} *${item.nama}*\n━━━━━━━━━━━━━━━━\n⏰ Waktu: ${item.waktu} WIB\n📝 ${item.pesan}\n\n📍 Wilayah: Bireuen (Aceh)\n📅 ${__autoSholatCache.gregorian}\n━━━━━━━━━━━━━━━━\n#sholat #${item.nama.toLowerCase()} #bireuen\n\n_Tag motion untuk semua member_`
  const mentions = Array.isArray(participants) ? participants.map(a => a.id || a.jid).filter(Boolean) : []

  Promise.resolve().then(async () => {
    await conn.sendMessage(id, { text: caption, mentions })
    if (item.nama === 'Maghrib') await conn.sendFile(id, '', '', '', null, true)
    else if (item.nama === 'Imsak') await conn.sendFile(id, '', '', '', null, true)
  }).catch(e => console.error('[AUTO SHOLAT SEND]', e))
  return false
}
