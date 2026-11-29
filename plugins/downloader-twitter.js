const axios = require('axios')
const cheerio = require('cheerio')
const qs = require('qs')

async function twitterScrape(link) {
  const payload = { url: link }

  const { data } = await axios.post(
    'https://www.expertsphp.com/instagram-reels-downloader.php',
    qs.stringify(payload),
    {
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
        'user-agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36'
      }
    }
  )

  const $ = cheerio.load(data)

  const video =
    $('table.table-condensed tbody tr td video').attr('src') ||
    $('table.table-condensed tbody tr td a[download]').attr('href')

  if (!video) throw 'Video tidak ditemukan'

  return video
}

let handler = async (m, { conn, args, usedPrefix, command }) => {
  if (!args[0]) {
    throw `Contoh:\n${usedPrefix + command} https://twitter.com/user/status/123456789`
  }

  const url = args[0]

  if (!/twitter\.com|x\.com/i.test(url)) {
    throw 'URL Twitter/X tidak valid'
  }

  await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

  try {
    const videoUrl = await twitterScrape(url)

    await conn.sendMessage(
      m.chat,
      {
        video: { url: videoUrl },
        mimetype: 'video/mp4'
      },
      { quoted: m }
    )

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })

  } catch (e) {
    console.error(e)
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
    throw 'Gagal mengunduh video Twitter'
  }
}

handler.help = ['twitter <url>']
handler.tags = ['downloader']
handler.command = /^(twitter|tw|x)$/i
handler.limit = true

module.exports = handler