const { createCanvas } = require('canvas')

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

const handler = async (m, { conn, args, command }) => {
  try {
    const text = args.join(' ')?.trim() || ''
    const q = m.quoted ? m.quoted : m
    const mime = (q.msg || q).mimetype || ''
    const cmdName = command || 'upgc'

    if (!mime && !text) {
      return m.reply(
        `💬 Reply media atau tambahkan teks.\n` +
        `📌 Contoh:\n.${cmdName} (reply image/video/audio) Hai ini saya`
      )
    }

    await m.reply('wait...')

    if (!mime) {
      const color = randomColor()
      const buffer = await makeTextImage(text, color)

      await conn.sendMessage(m.chat, {
        groupStatusMessage: {
          image: buffer
        }
      })

      return m.reply(`✅ Story teks berhasil dikirim!\n🎨 Warna: ${color}`)
    }

    const buffer = await q.download()
    let mediaType

    if (/image/.test(mime)) mediaType = 'image'
    else if (/video/.test(mime)) mediaType = 'video'
    else if (/audio/.test(mime)) mediaType = 'audio'
    else return m.reply('⚠️ File yang didukung cuma: *foto, video, atau audio (MP3)*')

    await conn.sendMessage(m.chat, {
      groupStatusMessage: {
        [mediaType]: buffer,
        caption: text || ''
      }
    })

    await m.reply(`✅ Story grup dikirim!`)

  } catch (e) {
    console.error('[ERR UPGC]', e)
    await m.reply('❌ Terjadi kesalahan.\n' + (e.message || e))
  }
}

handler.help = ['upgc <caption>']
handler.tags = ['group']
handler.command = /^(upgc)$/i
handler.group = true
handler.admin = false

module.exports = handler