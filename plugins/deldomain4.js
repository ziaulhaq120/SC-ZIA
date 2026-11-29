const axios = require('axios')

let handler = async (m, { text, command }) => {
  if (!text) {
    return m.reply(
      `Format salah!\n\nContoh:\n.${command} tesss.idnet.my.id`
    )
  }

  let fullDomain = text.trim().toLowerCase()

  if (!fullDomain.endsWith('.idnet.my.id')) {
    return m.reply('Domain tidak valid (harus idnet.my.id)')
  }

  let subdomain = fullDomain.replace('.idnet.my.id', '')
  let domain = 'idnet.my.id'

  let payload = {
    action: 'delete',
    subdomain,
    domain
  }

  try {
    let res = await axios.post(
      'https://www.idnet.my.id/subdomain',
      payload,
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    if (!res.data || res.data.success !== true) {
      throw res.data?.message || 'Gagal menghapus subdomain'
    }

    let msg = `
SUBDOMAIN BERHASIL DIHAPUS

Domain: ${fullDomain}

Message:
${res.data.message || 'Success'}
`.trim()

    await m.reply(msg)

  } catch (err) {
    let errMsg =
      err?.response?.data?.message ||
      err?.response?.data ||
      err?.message ||
      String(err)

    if (/not found|tidak ditemukan|does not exist/i.test(errMsg)) {
      return m.reply(
        `SUBDOMAIN TIDAK DITEMUKAN

${fullDomain}

Record tidak ada atau sudah terhapus.`
      )
    }

    console.error(errMsg)
    await m.reply(`Gagal menghapus subdomain\n\n${errMsg}`)
  }
}

handler.help = ['deldomain4 subdomain.idnet.my.id']
handler.tags = ['internet']
handler.command = /^deldomain4$/i
handler.owner = true

module.exports = handler