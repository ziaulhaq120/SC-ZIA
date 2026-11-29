const axios = require('axios')

let handler = async (m) => {
  try {
    // 1. Ambil IP public VPS
    let ipRes = await axios.get('https://api.ipify.org?format=json', {
      timeout: 10000
    })

    let ip = ipRes.data?.ip
    if (!ip) throw 'Gagal mengambil IP VPS'

    // 2. Cek role API pakai IP VPS
    let res = await axios.get(
      'https://ytdlpyton.nvlgroup.my.id/role/check',
      {
        params: { ip },
        timeout: 15000
      }
    )

    let data = res.data
    if (!data || !data.ip) {
      throw 'Respon API tidak valid'
    }

    let time = data.time_remaining || {}
    let limits = data.limits || {}

    let msg = `
*CEK API VPS*

🌐 IP VPS: ${data.ip}
👤 Role: ${data.role || '-'}
📌 Status: ${data.status || '-'}
⏳ Expired: ${data.expired || '-'}

*Sisa Waktu*
- Hari   : ${time.days ?? 0}
- Jam    : ${time.hours ?? 0}
- Menit  : ${time.minutes ?? 0}

*Limit*
- Resolusi : ${limits.resolution || '-'}p
- Max Size : ${limits.max_size_mb || '-'} MB
- RPM      : ${limits.rpm || '-'}
`.trim()

    await m.reply(msg)

  } catch (err) {
    let errMsg =
      err?.response?.data?.message ||
      err?.response?.data ||
      err?.message ||
      String(err)

    console.error(errMsg)
    await m.reply(
      `❌ Gagal cek API VPS\n\n${errMsg}`
    )
  }
}

handler.help = ['cekapi']
handler.tags = ['internet']
handler.command = /^cekapi$/i
handler.owner = false

module.exports = handler