const axios = require('axios')
const cheerio = require('cheerio')

let handler = async (m, { conn, args, usedPrefix, command }) => {
  if (!args[0]) {
    throw `Contoh:\n${usedPrefix + command} https://www.mediafire.com/file/xxxxx/file.zip`
  }

  if (!/mediafire\.com/i.test(args[0])) {
    throw 'URL MediaFire tidak valid'
  }

  await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

  try {
    const html = await axios.get(args[0], {
      headers: {
        'user-agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      maxRedirects: 5
    })

    const $ = cheerio.load(html.data)

    const downloadUrl =
      $('#downloadButton').attr('href') ||
      $('a[aria-label="Download file"]').attr('href')

    if (!downloadUrl) {
      throw 'Gagal menemukan link download MediaFire'
    }

    let fileName =
      $('.promo_caption').text().trim() ||
      $('.filename').text().trim() ||
      $('title').text().replace(' - MediaFire', '').trim()

    let fileSize =
      $('.dl-info .p-info').text().trim() ||
      $('.filetype span').last().text().trim()

    const caption =
      fileName + (fileSize ? ` (${fileSize})` : '')

    await conn.sendMessage(
      m.chat,
      {
        document: { url: downloadUrl },
        fileName: fileName || 'mediafire-file',
        mimetype: 'application/octet-stream',
        caption
      },
      { quoted: m }
    )

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })

  } catch (e) {
    console.error(e)
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
    throw 'Terjadi kesalahan saat mengambil file MediaFire'
  }
}

handler.help = ['mediafire <url>']
handler.tags = ['downloader']
handler.command = /^(mediafire|mf)$/i
handler.limit = true

module.exports = handler