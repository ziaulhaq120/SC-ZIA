const axios = require('axios')
const uploadImage = require('../lib/uploadImage.js')

const API_URL = 'https://anabot.my.id/api/tools/ihancer'

let handler = async (m, { conn, usedPrefix, command }) => {
  try {
    const q = m.quoted ? m.quoted : m
    const mime = (q.msg || q).mimetype || q.mediaType || ''

    if (!/^image/.test(mime) || /webp/.test(mime)) {
      return m.reply(`Kirim gambar dengan caption *${usedPrefix + command}* atau tag gambar yang sudah dikirim.`)
    }

    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

    const img = await q.download()
    if (!img) throw new Error('Gagal download gambar')

    const uploaded = await uploadImage(img)
    if (!uploaded) throw new Error('Gagal upload gambar ke server')

    console.log('[HD] uploaded:', uploaded)

    const { data } = await axios.post(
      API_URL,
      {
        apikey: 'freeApikey',
        url: uploaded,
        file: '',
        method: 1,
        size: 'high'
      },
      {
        headers: {
          'content-type': 'application/json',
          'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Mobile Safari/537.36',
          'referer': 'https://anabot.my.id/docs/tools/ihancer'
        },
        responseType: 'arraybuffer',
        timeout: 60000,
        maxContentLength: 50 * 1024 * 1024
      }
    )

    const buffer = Buffer.from(data)
    if (buffer.length < 100) throw new Error('Response bukan gambar valid')

    await conn.sendMessage(m.chat, {
      image: buffer,
      caption: 'ɪɴɪ ʜᴀsɪʟɴʏᴀ sᴀʏᴀɴɢ 💕'
    }, { quoted: m })

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
  } catch (e) {
    console.error('[HD ERROR]', e)
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
    m.reply(`❌ Gagal memproses gambar: ${e.message || e}`)
  }
}

handler.command = handler.help = ['hd']
handler.tags = ['tools']
handler.limit = 7
handler.register = true

module.exports = handler