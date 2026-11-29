const axios = require('axios')

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    throw `Contoh penggunaan:\n\n${usedPrefix + command} ping google.com\n${usedPrefix + command} http 1.1.1.1`
  }

  let [type, host] = text.split(' ')
  const valid = ['ping', 'http', 'tcp', 'dns', 'udp']
  if (!type || !host) throw `Format salah!\nContoh: ${usedPrefix + command} ping google.com`
  if (!valid.includes(type)) throw `*Jenis cek tidak valid!*\nGunakan salah satu dari: ${valid.join(', ')}`

  await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

  try {
    const res = await axios.get(`https://check-host.net/check-${type}?host=${host}&max_nodes=5`, {
      headers: {
        Accept: 'application/json'
      }
    })

    const requestId = res.data.request_id
    if (!requestId) throw 'Gagal membuat request ke server check-host.'

    await new Promise(r => setTimeout(r, 3000)) // tunggu 3 detik sebelum ambil hasil

    const result = await axios.get(`https://check-host.net/check-result/${requestId}`, {
      headers: {
        Accept: 'application/json'
      }
    })

    let textResult = `📡 *Hasil Cek Host*\n\n🔍 *Tipe:* ${type.toUpperCase()}\n🌐 *Host:* ${host}\n\n`
    const data = result.data

    for (let node in data) {
      const resArray = data[node]
      if (!resArray || !Array.isArray(resArray)) continue
      const ip = node.split('.')[0]
      const status = resArray[0] && typeof resArray[0] === 'string' ? resArray[0] : JSON.stringify(resArray[0])
      textResult += `📍 ${ip}: ${status}\n`
    }

    await conn.sendMessage(m.chat, { text: textResult })
    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })

  } catch (e) {
    console.log('[CEKHOST ERROR]', e)
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
    throw '❌ Gagal mengambil hasil cek host. Coba lagi nanti.'
  }
}

handler.help = ['cekhost']
handler.tags = ['tools']
handler.command = /^cekhost$/i
handler.limit = true

module.exports = handler