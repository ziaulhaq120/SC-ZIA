const axios = require('axios')

let handler = async (m, { text }) => {
  if (!text)
    throw `Masukkan subdomain yang ingin dihapus!\n\nContoh:\n.deldomain tes.ziaul.my.id\n.deldomain https://tes.ziaul.my.id`

  let domain = text
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '')

  const zone_id = '2283f7c4047f935a0a6f09b5f994491a'
  const api_token = 'l0-2SImJohs4BOPGDa6YHzOnJAvWY88th09KXmQ5'
  const base = 'https://api.cloudflare.com/client/v4'

  try {
    await m.reply(`🔍 Mencari DNS record *${domain}* ...`)

    const records = await axios.get(
      `${base}/zones/${zone_id}/dns_records?name=${domain}`,
      {
        headers: {
          Authorization: `Bearer ${api_token}`,
          'Content-Type': 'application/json'
        }
      }
    )

    const record = records.data.result[0]
    if (!record)
      throw '❌ Subdomain tidak ditemukan!'

    const del = await axios.delete(
      `${base}/zones/${zone_id}/dns_records/${record.id}`,
      {
        headers: {
          Authorization: `Bearer ${api_token}`,
          'Content-Type': 'application/json'
        }
      }
    )

    if (!del.data.success)
      throw '❌ Gagal menghapus subdomain.'

    await m.reply(`✅ Subdomain *${domain}* berhasil dihapus!`)

  } catch (e) {
    console.error(e.response?.data || e.message)
    await m.reply(
      `🚫 Error: ${
        e.response?.data?.errors?.[0]?.message || e.message
      }`
    )
  }
}

handler.help = ['deldomain3 <domain>']
handler.tags = ['dns']
handler.command = /^deldomain3$/i
handler.owner = true
handler.premium = true

module.exports = handler