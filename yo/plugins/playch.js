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
    const headers = { 'Content-Type': 'application/json' }

    const { data: infoRes } = await axios.post(
      'https://ytdl.ziaul.biz.id/api/info',
      { url: videoUrl },
      { headers, timeout: 30000 }
    )

    if (!infoRes?.success || !infoRes?.video?.key) {
      return m.reply(`❌ Gagal mendapatkan info video: ${infoRes?.message || 'Key tidak ditemukan'}`)
    }

    const dlKey = infoRes.video.key
    const quality = '128'

    const { data: dlRes } = await axios.post(
      'https://ytdl.ziaul.biz.id/api/download',
      { key: dlKey, quality, downloadType: 'audio' },
      { headers, timeout: 30000 }
    )

    const downloadUrl = dlRes?.url || dlRes?.result?.url || dlRes?.downloadUrl
    if (!dlRes?.success || !downloadUrl) {
      return m.reply(`❌ Gagal mendapatkan link audio: ${dlRes?.message || 'URL kosong'}`)
    }

    const audioResponse = await axios.get(downloadUrl, {
      responseType: 'arraybuffer',
      timeout: 60000
    })

    const audioBuffer = Buffer.from(audioResponse.data)
    const { buffer: pttBuffer, converted } = await convertToPTT(audioBuffer)

    const duration = video.seconds
      ? `${Math.floor(video.seconds / 60)}:${String(video.seconds % 60).padStart(2, '0')}`
      : (infoRes.video.durationLabel || 'Tidak diketahui')

    const targetChat = global.idch || m.chat
    const title = String(infoRes.video.title || video.title || 'Audio').trim()
    const artist = video.author?.name || 'Unknown'
    const safeName = title.replace(/[^\w\s-]/g, '').trim() || 'audio'

    const audioContext = {
      isForwarded: true,
      forwardedNewsletterMessageInfo: {
        newsletterJid: global.idch || '120363407282646808@newsletter',
        newsletterName: title,
        serverMessageId: 1
      }
    }

    let sentAudio
    try {
      if (converted) {
        sentAudio = await conn.sendMessage(targetChat, {
          audio: pttBuffer,
          mimetype: 'audio/ogg; codecs=opus',
          ptt: true,
          fileName: `${safeName}.opus`,
          contextInfo: audioContext
        })
      } else {
        sentAudio = await conn.sendMessage(targetChat, {
          audio: audioBuffer,
          mimetype: 'audio/mpeg',
          ptt: false,
          fileName: `${safeName}.mp3`,
          contextInfo: audioContext
        })
      }
    } catch (_) {
      sentAudio = await conn.sendMessage(targetChat, {
        audio: audioBuffer,
        mimetype: 'audio/mpeg',
        ptt: false,
        fileName: `${safeName}.mp3`
      })
    }

    if (sentAudio && targetChat !== m.chat) {
      try {
        if (typeof conn.copyNForward === 'function') {
          await conn.copyNForward(m.chat, sentAudio, true)
        } else if (typeof conn.forwardMessage === 'function') {
          await conn.forwardMessage(m.chat, sentAudio, true)
        } else {
          await conn.sendMessage(m.chat, {
            audio: converted ? pttBuffer : audioBuffer,
            mimetype: converted ? 'audio/ogg; codecs=opus' : 'audio/mpeg',
            ptt: Boolean(converted),
            fileName: converted ? `${safeName}.opus` : `${safeName}.mp3`
          }, { quoted: m })
        }
      } catch (fwdErr) {
        console.error('Forward audio err:', fwdErr)
      }
    }

    await conn.sendMessage(m.chat, {
      text: `✅ *Audio berhasil dikirim!*\n\n` +
            `🎵 *Judul:* ${title}\n` +
            `👤 *Artist:* ${artist}\n` +
            `⏱️ *Durasi:* ${duration}\n` +
            `📥 *Kualitas:* ${quality}kbps\n` +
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
  return new Promise((resolve) => {
    const input = join(tmpdir(), `in_${Date.now()}.mp3`)
    const output = join(tmpdir(), `out_${Date.now()}.opus`)

    fs.writeFileSync(input, inputBuffer)

    const ff = spawn('ffmpeg', [
      '-i', input,
      '-c:a', 'libopus',
      '-b:a', '64k',
      '-ar', '48000',
      '-ac', '1',
      '-avoid_negative_ts', 'make_zero',
      '-f', 'ogg',
      '-y',
      output
    ])

    ff.on('close', () => {
      try {
        if (fs.existsSync(output)) {
          const buf = fs.readFileSync(output)
          fs.unlinkSync(input)
          fs.unlinkSync(output)
          resolve({ buffer: buf, converted: true })
        } else {
          fs.unlinkSync(input)
          resolve({ buffer: inputBuffer, converted: false })
        }
      } catch (cleanupError) {
        resolve({ buffer: inputBuffer, converted: false })
      }
    })

    ff.on('error', () => {
      try {
        if (fs.existsSync(input)) fs.unlinkSync(input)
        if (fs.existsSync(output)) fs.unlinkSync(output)
      } catch (e) {}
      resolve({ buffer: inputBuffer, converted: false })
    })

    setTimeout(() => {
      try {
        ff.kill()
        if (fs.existsSync(input)) fs.unlinkSync(input)
        if (fs.existsSync(output)) fs.unlinkSync(output)
      } catch (e) {}
      resolve({ buffer: inputBuffer, converted: false })
    }, 30000)
  })
}

handler.help = ['playch <judul/url>']
handler.command = /^(playch|playchannel)$/i
handler.tags = ['downloader']
handler.limit = false

module.exports = handler
