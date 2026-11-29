const axios = require('axios')

const API_URL = 'https://api.azbry.com/api/download/instagram'
const UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Mobile Safari/537.36'

function extractMediaItems(data) {
  const items = []

  if (Array.isArray(data?.videos)) {
    for (const url of data.videos) {
      if (typeof url === 'string' && url.trim()) {
        items.push({ type: 'video', url: url.trim() })
      }
    }
  }

  if (Array.isArray(data?.images)) {
    for (const url of data.images) {
      if (typeof url === 'string' && url.trim()) {
        items.push({ type: 'image', url: url.trim() })
      }
    }
  }

  if (!items.length && Array.isArray(data?.url)) {
    for (const url of data.url) {
      if (typeof url === 'string' && url.trim()) {
        const isVid = /\.(mp4|mov|webm)|\/get\?token=/i.test(url)
        items.push({ type: isVid ? 'video' : 'image', url: url.trim() })
      }
    }
  } else if (!items.length && typeof data?.url === 'string' && data.url.trim()) {
    const u = data.url.trim()
    const isVid = data?.type === 'video' || /\.(mp4|mov|webm)|\/get\?token=/i.test(u)
    items.push({ type: isVid ? 'video' : 'image', url: u })
  }

  return items
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

let handler = async (m, { conn, args, usedPrefix, command }) => {
  const url = args[0]
  if (!url) {
    return m.reply(`*Contoh:* ${usedPrefix}${command} https://www.instagram.com/p/DgMjATMCqtl/`)
  }

  if (!/instagram\.com\/(p|reel|reels|tv|stories)\//i.test(url)) {
    return m.reply('URL Instagram tidak valid!')
  }

  await m.reply('⏳ Sedang mengambil media dari Instagram...')

  try {
    const { data } = await axios.get(API_URL, {
      params: { url },
      headers: {
        'User-Agent': UA,
        'Accept': 'application/json, text/plain, */*'
      },
      timeout: 25000
    })

    if (!data?.status) {
      throw new Error(data?.message || data?.error || 'API mengembalikan status gagal')
    }

    const mediaList = extractMediaItems(data)
    if (!mediaList.length) {
      return m.reply('Media tidak ditemukan pada respons API.')
    }

    for (let i = 0; i < mediaList.length; i++) {
      if (i > 0) await sleep(1000)
      const item = mediaList[i]
      const caption = `*Instagram Downloader (${i + 1}/${mediaList.length})*`

      if (item.type === 'video') {
        await conn.sendMessage(
          m.chat,
          { video: { url: item.url }, caption },
          { quoted: m }
        )
      } else {
        await conn.sendMessage(
          m.chat,
          { image: { url: item.url }, caption },
          { quoted: m }
        )
      }
    }
  } catch (err) {
    console.error('[IG DOWNLOADER ERROR]', err)
    const detail = err?.response?.status
      ? `HTTP ${err.response.status}: ${typeof err.response.data === 'string' ? err.response.data.slice(0, 200) : JSON.stringify(err.response.data)}`
      : err.message
    return m.reply(`❌ Gagal mengunduh media Instagram.\n*Alasan:* ${detail}`)
  }
}

handler.help = ['ig <url>', 'igdl <url>']
handler.tags = ['downloader']
handler.command = /^(ig|instagram|igdl|instagramdl|igstory)$/i
handler.limit = true

module.exports = handler