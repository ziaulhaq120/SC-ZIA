const axios = require('axios')

let handler = async (m, { conn, text }) => {
  let code = text

  if (!code && m.quoted?.text) {
    code = m.quoted.text
  }

  if (!code) {
    return m.reply(
      '❌ Masukkan kode atau reply pesan kode\n\nContoh:\n.carbon console.log("Hello World")'
    )
  }

  try {
    await conn.sendMessage(m.chat, {
      react: { text: '⏳', key: m.key }
    })

    const res = await axios.post(
      'https://api.kanata.web.id/carbon',
      {
        bg: '#abb8c3',
        code: code,
        lang: 'elixir',
        theme: 'Dracula'
      },
      {
        headers: {
          'accept': 'image/png',
          'Content-Type': 'application/json'
        },
        responseType: 'arraybuffer',
        timeout: 30000
      }
    )

    const buffer = Buffer.from(res.data)

    await conn.sendMessage(
      m.chat,
      {
        image: buffer,
        caption: '✅ Carbon berhasil dibuat'
      },
      { quoted: m }
    )

    await conn.sendMessage(m.chat, {
      react: { text: '✅', key: m.key }
    })

  } catch (e) {
    console.error(e?.response?.data || e)

    await conn.sendMessage(m.chat, {
      react: { text: '❌', key: m.key }
    })

    m.reply(
      `❌ Carbon Error\n\n` +
      `Status : ${e.response?.status || 'unknown'}\n` +
      `Detail : ${e.response?.data?.message || e.message}`
    )
  }
}

handler.help = ['carbon <code>']
handler.tags = ['tools']
handler.command = /^carbon$/i
handler.limit = 5

module.exports = handler