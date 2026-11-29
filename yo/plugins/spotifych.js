const axios = require('axios')
const fs = require('fs')
const path = require('path')
const { exec } = require('child_process')

let handler = async (m, { conn, args }) => {
  if (!args.length) {
    return m.reply('❌ Masukkan judul lagu\nContoh: .spotifych duka')
  }

  const query = args.join(' ')
  const targetChat = global.idch || m.chat

  const tmpDir = path.join(__dirname, '../tmp')
  if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir)

  const rawFile = path.join(tmpDir, `${Date.now()}.mp3`)
  const opusFile = path.join(tmpDir, `${Date.now()}.opus`)

  try {
    await conn.sendMessage(m.chat, {
      react: { text: '⏳', key: m.key }
    })

    const api = await axios.get(
      'https://apiziaul.vercel.app/api/downloader/playspotify',
      {
        params: { query },
        timeout: 30000
      }
    )

    const video = api.data?.result
    if (!video || !video.audio_base64) {
      throw new Error('Data Spotify tidak valid')
    }

    const duration = video.duration || '-'

    fs.writeFileSync(rawFile, Buffer.from(video.audio_base64, 'base64'))

    await new Promise((resolve, reject) => {
      exec(
        `ffmpeg -y -i "${rawFile}" -c:a libopus -b:a 48k -vbr on "${opusFile}"`,
        err => {
          if (err) reject(err)
          else resolve()
        }
      )
    })

    const pttBuffer = fs.readFileSync(opusFile)

    await conn.sendMessage(
      targetChat,
      {
        audio: pttBuffer,
        mimetype: 'audio/ogg; codecs=opus',
        ptt: true,
        fileName: `${video.title.replace(/[^\w\s]/gi, '')}.opus`,
        contextInfo: {
          externalAdReply: {
            title: video.title.slice(0, 50),
            body: `⏱️ ${duration} | ${video.artist || 'Spotify'}`,
            thumbnailUrl: video.cover,
            sourceUrl: video.spotify_url,
            mediaType: 1,
            renderLargerThumbnail: true
          }
        }
      }
    )

    await conn.sendMessage(
      m.chat,
      {
        text:
          `✅ *Audio berhasil dikirim!*\n\n` +
          `🎵 *Judul:* ${video.title}\n` +
          `👤 *Artist:* ${video.artist || 'Unknown'}\n` +
          `⏱️ *Durasi:* ${duration}\n` +
          `📢 *Channel:* https://whatsapp.com/channel/0029VbCM5YnCHDyiqwj6Zi26`
      },
      { quoted: m }
    )

    await conn.sendMessage(m.chat, {
      react: { text: '✅', key: m.key }
    })

    fs.unlinkSync(rawFile)
    fs.unlinkSync(opusFile)

  } catch (e) {
    console.error(e)
    await conn.sendMessage(m.chat, {
      react: { text: '❌', key: m.key }
    })
    m.reply('❌ Gagal memproses Spotify')
  }
}

handler.help = ['spotifych <judul>']
handler.tags = ['downloader']
handler.command = /^spotifych$/i
handler.limit = 5

module.exports = handler