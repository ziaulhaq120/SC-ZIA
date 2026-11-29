const { createCanvas } = require('canvas')
const axios = require('axios')

function randomColor() {
  const colors = [
    '#ff6b6b', '#6b5b95', '#88b04b', '#f7cac9', '#92a8d1',
    '#955251', '#b565a7', '#009b77', '#dd4124', '#45b8ac'
  ]
  return colors[Math.floor(Math.random() * colors.length)]
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ')
  const lines = []

  for (let n = 0; n < words.length; n++) {
    let word = words[n]

    while (ctx.measureText(word).width > maxWidth) {
      let temp = ''
      for (let i = 0; i < word.length; i++) {
        const test = temp + word[i]
        if (ctx.measureText(test).width > maxWidth) break
        temp = test
      }
      lines.push(temp)
      word = word.slice(temp.length)
    }

    if (lines.length === 0 || ctx.measureText(lines[lines.length - 1] + ' ' + word).width > maxWidth) {
      lines.push(word)
    } else {
      lines[lines.length - 1] += ' ' + word
    }
  }

  return lines
}

async function makeTextImage(text, color) {
  const canvas = createCanvas(720, 720)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 720, 720)
  ctx.font = 'bold 52px Sans'
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const lines = wrapText(ctx, text, 680)
  const lineHeight = 60
  const startY = 360 - (lines.length - 1) * (lineHeight / 2)
  lines.forEach((line, i) => {
    ctx.fillText(line, 360, startY + i * lineHeight)
  })
  return canvas.toBuffer()
}

async function downloadFromUrl(url) {
  try {
    const response = await axios({
      method: 'GET',
      url: url,
      responseType: 'arraybuffer',
      timeout: 60000,
      maxContentLength: 100 * 1024 * 1024,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    })
    
    return {
      buffer: Buffer.from(response.data),
      contentType: response.headers['content-type'],
      contentLength: response.headers['content-length']
    }
  } catch (error) {
    throw new Error(`Gagal download dari URL: ${error.message}`)
  }
}

function detectMediaTypeFromUrl(url) {
  const urlLower = url.toLowerCase()
  
  if (urlLower.match(/\.(jpg|jpeg|png|gif|webp|bmp)$/)) return 'image'
  if (urlLower.match(/\.(mp4|avi|mov|mkv|webm|3gp|wmv|flv)$/)) return 'video'
  if (urlLower.match(/\.(mp3|wav|ogg|m4a|flac|aac)$/)) return 'audio'
  
  if (urlLower.includes('/image/') || urlLower.includes('/img/')) return 'image'
  if (urlLower.includes('/video/') || urlLower.includes('/vid/')) return 'video'
  if (urlLower.includes('/audio/') || urlLower.includes('/sound/')) return 'audio'
  
  return null
}

function detectMediaTypeFromBuffer(buffer, mimeType) {
  if (!mimeType) {
    if (buffer.slice(0, 3).toString('hex') === '474946') return 'image'
    if (buffer.slice(0, 4).toString('hex') === '89504e47') return 'image'
    if (buffer.slice(0, 2).toString('hex') === 'ffd8') return 'image'
    if (buffer.slice(0, 4).toString() === 'RIFF' && buffer.slice(8, 12).toString() === 'WEBP') return 'image'
    
    if (buffer.slice(0, 4).toString() === 'ftyp') return 'video'
    if (buffer.slice(0, 4).toString() === 'RIFF') return 'video'
    if (buffer.slice(0, 4).toString() === '1a45dfa3') return 'video'
    
    if (buffer.slice(0, 3).toString() === 'ID3') return 'audio'
    if (buffer.slice(0, 4).toString() === 'OggS') return 'audio'
    if (buffer.slice(0, 4).toString() === 'fLaC') return 'audio'
    
    return null
  }
  
  if (/image/.test(mimeType)) return 'image'
  if (/video/.test(mimeType)) return 'video'
  if (/audio/.test(mimeType)) return 'audio'
  
  return null
}

let handler = async (m, { conn, args, command }) => {
  try {
    const text = args.join(' ')?.trim() || ''
    const q = m.quoted ? m.quoted : m
    const mime = (q.msg || q).mimetype || ''
    const cmdName = command || 'upgc3'

    const urlRegex = /https?:\/\/[^\s]+/g
    const urls = text.match(urlRegex)
    let cleanText = text.replace(urlRegex, '').trim()
    
    let mediaUrl = null
    if (urls && urls.length > 0) {
      mediaUrl = urls[0]
    }

    if (!mime && !text && !mediaUrl) {
      return m.reply(
        `💬 Cara Penggunaan:\n` +
        `• Reply media + teks: .${cmdName} caption text\n` +
        `• URL media + teks: .${cmdName} https://example.com/video.mp4 caption text\n` +
        `• Teks saja: .${cmdName} teks untuk story\n\n` +
        `📌 Contoh:\n` +
        `.${cmdName} https://files.catbox.moe/rhmh76.mp4 Lihat video ini!\n\n` +
        `💾 Max Size: 100MB`
      )
    }

    await m.reply('wait...')

    if (!mime && !mediaUrl && cleanText) {
      const color = randomColor()
      const buffer = await makeTextImage(cleanText, color)

      await conn.sendMessage(m.chat, {
        groupStatusMessage: {
          image: buffer
        }
      })

      return m.reply(`✅ Story teks berhasil dikirim!\n🎨 Warna: ${color}`)
    }

    let buffer, mediaType

    if (mediaUrl) {
      const downloaded = await downloadFromUrl(mediaUrl)
      buffer = downloaded.buffer
      
      mediaType = detectMediaTypeFromUrl(mediaUrl) || 
                 detectMediaTypeFromBuffer(buffer, downloaded.contentType)
      
      if (!mediaType) {
        throw new Error('Tidak bisa mendeteksi jenis media dari URL')
      }
      
    } 
    else if (mime) {
      buffer = await q.download()
      mediaType = detectMediaTypeFromBuffer(buffer, mime)
    }

    if (!mediaType) {
      throw new Error('Jenis media tidak dikenali')
    }

    const maxSize = 100 * 1024 * 1024
    const fileSizeMB = (buffer.length / (1024 * 1024)).toFixed(1)
    
    if (buffer.length > maxSize) {
      throw new Error(`File terlalu besar (${fileSizeMB}MB). Maksimal 100MB`)
    }

    if (buffer.length < 100) {
      throw new Error('File terlalu kecil atau corrupt')
    }

    await conn.sendMessage(m.chat, {
      groupStatusMessage: {
        [mediaType]: buffer,
        caption: cleanText || ''
      }
    })

    await m.reply(`✅ Story berhasil dikirim!\n📦 Tipe: ${mediaType.toUpperCase()}\n💾 Size: ${fileSizeMB}MB`)

  } catch (e) {
    console.error('[ERR UPGC]', e)
    await m.reply('❌ Gagal mengirim story.\nError: ' + (e.message || e))
  }
}

handler.help = ['upgc3 <url/teks>']
handler.tags = ['group']
handler.command = /^(upgc3)$/i
handler.group = true
handler.admin = true

module.exports = handler