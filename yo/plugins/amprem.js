const axios = require('axios')

const BASE_URL = 'https://am.kyzzz.xyz'

async function reactMsg(conn, m, text) {
  try {
    if (typeof m.react === 'function') {
      await m.react(text)
    } else if (conn?.sendMessage) {
      await conn.sendMessage(m.chat, { react: { text, key: m.key } })
    }
  } catch {}
}

function sendReply(conn, m, text) {
  if (typeof m.reply === 'function') {
    return m.reply(text)
  }
  return conn.sendMessage(m.chat, { text }, { quoted: m })
}

const handler = async (m, { conn, text, usedPrefix, command }) => {
  const cmd = String(command || '').toLowerCase()

  if (cmd === 'amprem') {
    const email = (text || '').trim()

    if (!email) {
      return sendReply(
        conn,
        m,
        `✨ *ALIGHT MOTION PREMIUM — SEND LINK*\n\nKirim link verifikasi ke email Alight Motion kamu.\n\nContoh:\n${usedPrefix}${command} akunanda@gmail.com`
      )
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return sendReply(
        conn,
        m,
        `⚠️ Format email tidak valid. Masukkan alamat email yang benar!\n\nContoh:\n${usedPrefix}${command} akunanda@gmail.com`
      )
    }

    await reactMsg(conn, m, '⏳')

    try {
      const { data } = await axios.post(
        `${BASE_URL}/api/send-link`,
        { email },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 20000
        }
      )

      await reactMsg(conn, m, '✅')

      let caption = `📬 *LINK VERIFIKASI BERHASIL DIKIRIM!*\n\n`
      caption += `• *Email:* ${email}\n`
      if (data?.message) caption += `• *Status:* ${data.message}\n`
      caption += `\nSilakan cek inbox/spam email kamu, lalu salin link verifikasinya dan verifikasi dengan perintah:\n`
      caption += `\`${usedPrefix}amprem-verif ${email}|<link_dari_email>\``

      return sendReply(conn, m, caption)
    } catch (err) {
      await reactMsg(conn, m, '❌')
      const errMsg = err.response?.data?.message || err.response?.data?.error || err.message || 'Gagal mengirim link verifikasi.'
      return sendReply(conn, m, `❌ *Gagal Mengirim Link:*\n${errMsg}`)
    }
  }

  if (cmd === 'amprem-verif' || cmd === 'ampremverif') {
    if (!text || !text.includes('|')) {
      return sendReply(
        conn,
        m,
        `🔐 *ALIGHT MOTION PREMIUM — VERIFIKASI*\n\nVerifikasi akun Alight Motion menggunakan email dan link dari pesan masuk.\n\nContoh:\n${usedPrefix}${command} akunanda@gmail.com|https://alightcreative.com?link=...oobCode=...`
      )
    }

    const [rawEmail, ...restLink] = text.split('|')
    const email = rawEmail.trim()
    const link = restLink.join('|').trim()

    if (!email || !link) {
      return sendReply(
        conn,
        m,
        `⚠️ Format tidak lengkap!\n\nContoh:\n${usedPrefix}${command} akunanda@gmail.com|https://alightcreative.com?link=...oobCode=...`
      )
    }

    await reactMsg(conn, m, '⏳')

    try {
      const { data } = await axios.post(
        `${BASE_URL}/api/verify`,
        { email, link },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 25000
        }
      )

      await reactMsg(conn, m, '✅')

      let caption = `🎉 *VERIFIKASI ALIGHT MOTION SUKSES!*\n\n`
      caption += `• *Email:* ${email}\n`
      if (data?.message) caption += `• *Status:* ${data.message}\n`
      if (data?.data && typeof data.data === 'object') {
        for (const [k, v] of Object.entries(data.data)) {
          caption += `• *${k}:* ${v}\n`
        }
      }

      return sendReply(conn, m, caption.trim())
    } catch (err) {
      await reactMsg(conn, m, '❌')
      const errMsg = err.response?.data?.message || err.response?.data?.error || err.message || 'Gagal memverifikasi akun.'
      return sendReply(conn, m, `❌ *Gagal Verifikasi:*\n${errMsg}`)
    }
  }
}

handler.help = ['amprem <email>', 'amprem-verif <email|link>']
handler.tags = ['premium']
handler.command = /^(amprem|amprem-verif|ampremverif)$/i
handler.limit = true
handler.premium = true
handler.register = true

module.exports = handler
