const axios = require('axios')
const fetch = require('node-fetch')

let handler = async (m, { conn, text, command }) => {
  const ownerNumber = '6281376872631'
  const hargaMap = {
    '7': 1,
    '14': 10000,
    '30': 15000
  }

  const listHarga = `💸 *Harga Sewa Bot Zia*\n
⏳ 7 Hari : 5.000
⏳ 14 Hari : 10.000
⏳ 30 Hari : 15.000

Contoh:
• *${command} 7 https://chat.whatsapp.com/xxxxx*
Balas gambar QR dengan *done* jika sudah bayar.
Balas dengan *batal* untuk membatalkan.`

  const userId = m.sender
  global.sewaData = global.sewaData || {}

  if (!text) return m.reply(listHarga)

  if (text.toLowerCase() === 'batal') {
    if (!m.quoted) return m.reply('❌ Harap reply ke QR Code yang dikirim bot.')
    try {
      await conn.sendMessage(m.chat, { delete: m.quoted.key })
      return m.reply('✅ QR Code berhasil dibatalkan dan dihapus.')
    } catch (err) {
      return m.reply('❌ Gagal menghapus QR. Mungkin sudah kadaluarsa atau bukan dari bot.')
    }
  }

  if (text.toLowerCase() === 'done') {
    if (!m.quoted) return m.reply('❌ Harap reply ke QR Code yang sudah kamu bayar.')
    try {
      await conn.sendMessage(m.chat, { delete: m.quoted.key })

      // Kirim notifikasi ke owner
      await conn.sendMessage(ownerNumber + '@s.whatsapp.net', {
        text: `✅ *Pembayaran sewa bot diterima!*\n\n📱 Dari: wa.me/${m.sender.split('@')[0]}\n🕐 Waktu: ${new Date().toLocaleString('id-ID')}\n💬 Command: ${command}`
      })

      // Auto join grup jika ada
      if (global.sewaData[userId] && global.sewaData[userId].link) {
        let groupLink = global.sewaData[userId].link
        let code = groupLink.split('https://chat.whatsapp.com/')[1]
        await conn.groupAcceptInvite(code)
        await m.reply('✅ Bot berhasil masuk ke grup.')
        delete global.sewaData[userId]
      } else {
        await m.reply('❗ Tidak ada link grup yang terdaftar.')
      }
      return
    } catch (err) {
      console.log(err)
      return m.reply('❌ Gagal memproses pembayaran.')
    }
  }

  // proses jika format: sewabot1 7 https://chat.whatsapp.com/xxxx
  let [hari, linkGroup] = text.trim().split(' ')
  if (!hargaMap[hari]) return m.reply('❌ Masukkan durasi sewa: 7 / 14 / 30\n\n' + listHarga)
  if (!linkGroup || !linkGroup.startsWith('https://chat.whatsapp.com/')) return m.reply('❌ Masukkan link grup WhatsApp yang valid.')

  try {
    const amount = hargaMap[hari]
    const qrisUrl = `https://www.laurine.site/api/orkut/payment?amount=${amount}&codeqr=00020101021126570011ID.DANA.WWW011893600915381732154702098173215470303UMI51440014ID.CO.QRIS.WWW0215ID10253692673780303UMI5204549953033605802ID5908TOKO-ZIA6015Kab.%20Aceh%20Jeump6105242616304999B&apiKey=free`

    const { data } = await axios.get(qrisUrl)
    const { qrImageUrl, expirationTime } = data.data

    global.sewaData[userId] = {
      link: linkGroup,
      durasi: hari,
      waktu: +new Date()
    }

    const msg = await conn.sendMessage(m.chat, {
      image: { url: qrImageUrl },
      caption: `💳 *QRIS Pembayaran*\n\n⏳ Berlaku hingga: ${new Date(expirationTime).toLocaleTimeString('id-ID')}\n💰 Nominal: Rp${amount.toLocaleString('id-ID')}\n\nSetelah bayar, *balas gambar ini* lalu ketik *done*.\nJika ingin membatalkan, *balas gambar ini* lalu ketik *batal*.`
    }, { quoted: m })

    // Hapus otomatis setelah 2 menit
    setTimeout(async () => {
      try {
        await conn.sendMessage(m.chat, { delete: msg.key })
      } catch (e) {
        console.log('❌ Gagal hapus otomatis QR:', e)
      }
    }, 2 * 60 * 1000)

  } catch (e) {
    console.log(e)
    m.reply('❌ Gagal membuat QR pembayaran.')
  }
}

handler.command = /^sewabot$/i
handler.register = true
module.exports = handler