const axios = require('axios')
const fs = require('fs')
const path = require('path')
const { exec } = require('child_process')

let handler = async (m, { conn, args }) => {
  if (!args[0]) return m.reply('❌ Masukkan URL Pinterest')

  const url = args[0]
  const tmp = './tmp'
  if (!fs.existsSync(tmp)) fs.mkdirSync(tmp)

  const raw = path.join(tmp, `${Date.now()}_raw.mp4`)
  const fixed = path.join(tmp, `${Date.now()}_fix.mp4`)

  try {
    await conn.sendMessage(m.chat, {
      react: { text: '⏰', key: m.key }
    })

    const api = await axios.get(
      'https://ytdlpyton.nvlgroup.my.id/pinterest/download',
      { params: { url }, timeout: 20000 }
    )

    const media = api.data?.media
    if (!Array.isArray(media)) {
      throw { step: 'fetch api', detail: 'Media tidak valid' }
    }

    const video = media.find(
      v => v.type === 'video' && v.url && v.url.endsWith('.mp4')
    )

    const images = media
      .filter(v => v.type === 'image' && v.url)
      .sort((a, b) => (b.width * b.height) - (a.width * a.height))

    if (video) {
      const videoRes = await axios.get(video.url, {
        responseType: 'arraybuffer',
        timeout: 30000
      })

      fs.writeFileSync(raw, videoRes.data)

      let useFixed = false

      try {
        await new Promise((resolve, reject) => {
          exec(
            `ffmpeg -y -i "${raw}" -c:v libx264 -preset veryfast -pix_fmt yuv420p -profile:v baseline -level 3.0 -movflags +faststart -an "${fixed}"`,
            err => err ? reject(err) : resolve()
          )
        })
        useFixed = true
      } catch (fferr) {
        console.error('FFMPEG FAIL, SEND RAW VIDEO')
      }

      await conn.sendMessage(
        m.chat,
        {
          video: fs.readFileSync(useFixed ? fixed : raw),
          mimetype: 'video/mp4',
          caption: `✅ Pinterest Video\n${api.data.title || ''}`
        },
        { quoted: m }
      )

      if (fs.existsSync(raw)) fs.unlinkSync(raw)
      if (fs.existsSync(fixed)) fs.unlinkSync(fixed)

    } else if (images.length) {
      const img = await axios.get(images[0].url, {
        responseType: 'arraybuffer',
        timeout: 20000
      })

      await conn.sendMessage(
        m.chat,
        {
          image: Buffer.from(img.data),
          caption: `✅ Pinterest Image\n${api.data.title || ''}`
        },
        { quoted: m }
      )
    } else {
      throw { step: 'select media', detail: 'Tidak ada media valid' }
    }

    await conn.sendMessage(m.chat, {
      react: { text: '✅', key: m.key }
    })

  } catch (e) {
    console.error(e)
    await conn.sendMessage(m.chat, {
      react: { text: '❌', key: m.key }
    })
    m.reply(
      `❌ Pinterest Downloader Error\n\n` +
      `Step : ${e.step || 'unknown'}\n` +
      `Detail : ${e.detail || e.message}`
    )
  }
}

handler.help = ['pindl <url>']
handler.tags = ['downloader']
handler.command = /^pindl$/i
handler.limit = 5

module.exports = handler