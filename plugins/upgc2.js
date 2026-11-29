const uploadFile = require('../lib/uploadFile')
const { createCanvas } = require('canvas')

// helper: warna random untuk text image
function randomColor() {
  const colors = [
    '#ff6b6b', '#6b5b95', '#88b04b', '#f7cac9', '#92a8d1',
    '#955251', '#b565a7', '#009b77', '#dd4124', '#45b8ac'
  ]
  return colors[Math.floor(Math.random() * colors.length)]
}

// helper: buat text jadi image
async function makeTextImage(text, color) {
  const canvas = createCanvas(720, 720)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 720, 720)
  ctx.font = 'bold 52px Sans'
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const lines = text.split('\n')
  const lineHeight = 60
  const startY = 360 - (lines.length - 1) * (lineHeight / 2)
  lines.forEach((line, i) => {
    ctx.fillText(line, 360, startY + i * lineHeight)
  })
  return canvas.toBuffer()
}

// handler utama
let handler = async (m, { conn, args, isAdmin, isOwner, command }) => {
  try {
    if (!isAdmin && !isOwner)
      throw '⚠️ Fitur ini cuma bisa dipakai *admin grup* atau *owner bot*!'

    const text = args.join(' ')?.trim() || ''
    const q = m.quoted ? m.quoted : m
    const mime = (q.msg || q).mimetype || ''

    // ambil command dinamis
    const cmdName = command || 'upgc'

    // kalau tidak ada media dan teks → kasih contoh penggunaan
    if (!mime && !text) {
      return m.reply(
        `💬 Reply media atau tambahkan teks.\n` +
        `📌 *Contoh:*\n.${cmdName} (reply image/video/audio) Hai ini saya`
      )
    }

    // kirim wait message
    await m.reply('⏳ wait...')

    // === kalau tidak ada media (buat text jadi image) ===
    if (!mime) {
      const color = randomColor()
      const buffer = await makeTextImage(text, color)
      const url = await uploadFile(buffer)

      await conn.sendMessage(m.chat, {
        groupStatusMessage: {
          image: { url },
          caption: text
        }
      })

      return m.reply(`✅ Story teks dikirim!\n👤 Dari: ${m.pushName || 'Pengguna'}`)
    }

    // === kalau ada media ===
    const buffer = await q.download()
    const url = await uploadFile(buffer)
    let mediaType

    if (/image/.test(mime)) mediaType = 'image'
    else if (/video/.test(mime)) mediaType = 'video'
    else if (/audio/.test(mime)) mediaType = 'audio'
    else return m.reply('⚠️ File yang didukung cuma: *foto, video, atau audio (MP3)*')

    await conn.sendMessage(m.chat, {
      groupStatusMessage: {
        [mediaType]: { url },
        caption: text || ''
      }
    })

    await m.reply(`✅ Story grup dikirim!\n📁 Jenis: ${mediaType}\n👤 Dari: ${m.pushName || 'Pengguna'}`)

  } catch (e) {
    console.error('[ERR UPGC]', e)
    await m.reply('❌ Terjadi kesalahan.\n' + (e.message || e))
  }
}

handler.help = ['upgc2 <caption>']
handler.tags = ['group']
handler.command = /^(upgc|upgc2|swgroup)$/i // semua command bisa dipakai
handler.group = true
handler.admin = true

module.exports = handler