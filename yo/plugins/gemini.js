const axios = require('axios')

const GEMINI_KEY = 'AIzaSyCBg9DslwThTfEjIvNcv30ZS4r0rCrvByQ'
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'

let handler = async (m, { conn, text, usedPrefix, command }) => {
  try {
    await conn.sendMessage(m.chat, {
      react: { text: '⏳', key: m.key }
    })

    const q = m.quoted ? m.quoted : m
    const mime = (q.msg || q).mimetype || q.mediaType || ''
    let imgBuffer = null
    let mimeType = null

    if (/image\/(jpe?g|png|gif|webp)/.test(mime)) {
      try {
        imgBuffer = await q.download()
        mimeType = mime
      } catch (e) {
        console.log('Error download gambar:', e)
      }
    }

    let parts = []

    if (imgBuffer) {
      parts.push({
        inline_data: {
          mime_type: mimeType,
          data: imgBuffer.toString('base64')
        }
      })
    }

    parts.push({
      text: text
    })

    let payload = {
      contents: [{ parts }],
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1024,
      }
    }

    console.log('🔄 Mengirim ke Gemini...')
    let res = await axios.post(
      `${GEMINI_URL}?key=${GEMINI_KEY}`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 30000
      }
    )

    let output = res.data?.candidates?.[0]?.content?.parts
      ?.map(v => v.text)
      ?.join('\n')

    await m.reply(`🤖 *Gemini Response:*\n\n${output}`)

    await conn.sendMessage(m.chat, {
      react: { text: '✅', key: m.key }
    })

  } catch (error) {
    console.error('Error Gemini:', error)
    
    await conn.sendMessage(m.chat, {
      react: { text: '❌', key: m.key }
    })
    
    await m.reply('Gagal memproses')
  }
}

handler.help = ['gemini <teks>', 'gemini (reply gambar)']
handler.tags = ['ai']
handler.command = /^(gemini|ai)$/i
handler.limit = true

module.exports = handler