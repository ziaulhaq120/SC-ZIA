const yts = require('yt-search')
const axios = require('axios')
const { spawn } = require('child_process')
const { tmpdir } = require('os')
const { join } = require('path')
const fs = require('fs')

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) return m.reply(`Gunakan:\n${usedPrefix + command} <judul / url lagu>`)

  try {
    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

    let video
    if (/youtube\.com|youtu\.be/i.test(text)) {
      let id = text.includes('youtu.be/')
        ? text.split('youtu.be/')[1].split('?')[0]
        : text.split('v=')[1].split('&')[0]

      video = await yts({ videoId: id })
    } else {
      let res = await yts(text)
      if (!res.videos.length) return m.reply('Lagu tidak ditemukan')
      video = res.videos[0]
    }

    const videoUrl = video.url
    const encodedUrl = encodeURIComponent(videoUrl)
    const apiUrl = `https://api.ziaul.my.id/api/downloader/ytmp3v2?url=${encodedUrl}`
    
    const { data: apiResponse } = await axios.get(apiUrl)
    
    if (!apiResponse.status || !apiResponse.result) {
      return m.reply(`❌ Gagal mendapatkan audio: ${apiResponse.message || 'Unknown error'}`)
    }
    
    const audioInfo = apiResponse.result

    const audioResponse = await axios.get(audioInfo.downloadUrl, {
      responseType: 'arraybuffer',
      timeout: 60000
    })

    const audioBuffer = Buffer.from(audioResponse.data)
    
    const pttBuffer = await convertToPTT(audioBuffer)

    const duration = video.seconds
      ? `${Math.floor(video.seconds / 60)}:${String(video.seconds % 60).padStart(2, '0')}`
      : 'Tidak diketahui'

    const targetChat = global.idch || m.chat

    const waveform = Array.from({ length: 64 }, () => Math.floor(Math.random() * 100))

    await conn.sendMessage(targetChat, {
      audio: pttBuffer,
      mimetype: 'audio/ogg; codecs=opus',
      ptt: true,
      waveform: waveform,
      fileName: `${video.title.replace(/[^\w\s]/gi, '')}.opus`,
      contextInfo: {
        externalAdReply: {
          title: video.title.slice(0, 50),
          body: `⏱️ ${duration} | ${video.author?.name || 'YouTube'}`,
          thumbnailUrl: video.thumbnail,
          sourceUrl: video.url,
          mediaType: 1,
          renderLargerThumbnail: true
        }
      }
    })

    await conn.sendMessage(m.chat, {
      text: `✅ *Audio berhasil dikirim!*\n\n` +
            `🎵 *Judul:* ${video.title}\n` +
            `👤 *Artist:* ${video.author?.name || 'Unknown'}\n` +
            `⏱️ *Durasi:* ${duration}\n` +
            `📥 *Kualitas:* ${audioInfo.quality || '128kbps'}\n` +
            `📢 *Channel:* https://whatsapp.com/channel/0029VbCnWuyEgGfTzdS2h70o`
    }, { quoted: m })

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })

  } catch (e) {
    console.error('Play Channel Error:', e)
    await m.reply(`❌ Terjadi error saat memproses audio:\n\`\`\`${e.message}\`\`\``)
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
  }
}

async function convertToPTT(inputBuffer) {
  return new Promise((resolve, reject) => {
    const input = join(tmpdir(), `in_${Date.now()}.mp3`)
    const output = join(tmpdir(), `out_${Date.now()}.opus`)

    fs.writeFileSync(input, inputBuffer)

    const ff = spawn('ffmpeg', [
      '-i', input,
      '-c:a', 'libopus',
      '-b:a', '128k',
      '-vbr', 'on',
      '-compression_level', '10',
      '-application', 'voip',
      '-ar', '48000',
      '-ac', '1',
      '-f', 'ogg',
      '-y',
      output
    ])

    ff.stderr.on('data', (data) => {
      console.log('FFmpeg stderr:', data.toString())
    })

    ff.on('close', (code) => {
      try {
        if (fs.existsSync(output)) {
          const buf = fs.readFileSync(output)
          fs.unlinkSync(input)
          fs.unlinkSync(output)
          resolve(buf)
        } else {
          fs.unlinkSync(input)
          resolve(inputBuffer)
        }
      } catch (cleanupError) {
        resolve(inputBuffer)
      }
    })

    ff.on('error', (err) => {
      try {
        if (fs.existsSync(input)) fs.unlinkSync(input)
        if (fs.existsSync(output)) fs.unlinkSync(output)
      } catch (e) {}
      resolve(inputBuffer)
    })

    setTimeout(() => {
      try {
        ff.kill()
        if (fs.existsSync(input)) fs.unlinkSync(input)
        if (fs.existsSync(output)) fs.unlinkSync(output)
      } catch (e) {}
      resolve(inputBuffer)
    }, 30000)
  })
}

handler.help = ['playch <judul/url>']
handler.command = /^(playch|playchannel)$/i
handler.tags = ['downloader']
handler.limit = false

module.exports = handler