const axios = require('axios')

const API_URL = 'https://api.iyayn.web.id/api/downloader/fb'

let handler = async (m, { conn, args, usedPrefix, command }) => {
  if (!args[0]) throw `Masukkan URL Facebook!\n\nContoh:\n${usedPrefix + command} https://www.facebook.com/share/r/xxxx/\n${usedPrefix + command} https://fb.watch/xxxx/`

  const url = args[0].trim()

  if (!/(facebook\.com|fb\.watch|fb\.me)/i.test(url)) {
    throw 'URL Facebook tidak valid!'
  }

  await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

  try {
    const { data } = await axios.get(API_URL, {
      params: { url },
      headers: {
        'accept': 'application/json',
        'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'
      },
      timeout: 30000
    })

    if (data?.status !== 'succes' || !data?.video) {
      throw new Error(data?.message || 'Response API tidak valid')
    }

    const video = data.video

    // Prioritas kualitas: 720p → 540p → 360p
    const preferred = ['720', '540', '360']
    let chosen = null
    for (const q of preferred) {
      if (video[q]) {
        chosen = { quality: q, url: video[q].replace(/&amp;/g, '&') }
        break
      }
    }

    if (!chosen?.url) {
      throw new Error('Tidak ada link video di response')
    }

    const caption =
      `乂 *F A C E B O O K*\n\n` +
      `🎥 *Kualitas:* ${chosen.quality}p\n` +
      `🔗 *Source:* ${url}`

    await conn.sendMessage(m.chat, {
      video: { url: chosen.url },
      mimetype: 'video/mp4',
      caption
    }, { quoted: m })

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
  } catch (e) {
    console.error('[FB ERROR]', e)
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
    m.reply(`❌ Gagal download Facebook:\n${e.message || e}`)
  }
}

handler.help = ['fb <url>']
handler.tags = ['downloader']
handler.command = /^(fb|facebook|fbdl|facebookdl)$/i
handler.limit = true
handler.register = true

module.exports = handler