const axios = require('axios')
const fs = require('fs')
const path = require('path')
const { tmpdir } = require('os')
const { exec } = require('child_process')

function addWebpExif(webpPath, packname, author) {
  const buf = fs.readFileSync(webpPath)
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') return
  const json = JSON.stringify({ 'sticker-pack-id': 'zia-md-bratvid', 'sticker-pack-name': packname, 'sticker-pack-publisher': author, emojis: ['✨'] })
  const jsonBuf = Buffer.from(json, 'utf8')
  const prefix = Buffer.from([0x49, 0x49, 0x2A, 0x00, 0x08, 0x00, 0x00, 0x00, 0x01, 0x00, 0x41, 0x57, 0x07, 0x00])
  const lenBuf = Buffer.alloc(4)
  lenBuf.writeUInt32LE(jsonBuf.length, 0)
  const suffix = Buffer.from([0x16, 0x00, 0x00, 0x00])
  const exifPayload = Buffer.concat([prefix, lenBuf, suffix, jsonBuf])
  const chunkHeader = Buffer.alloc(8)
  chunkHeader.write('EXIF', 0, 'ascii')
  chunkHeader.writeUInt32LE(exifPayload.length, 4)
  const pad = exifPayload.length % 2 === 1 ? Buffer.from([0x00]) : Buffer.alloc(0)
  const exifChunk = Buffer.concat([chunkHeader, exifPayload, pad])
  let offset = 12
  const chunks = []
  let hasVp8x = false
  while (offset + 8 <= buf.length) {
    const fourCC = buf.toString('ascii', offset, offset + 4)
    const cSize = buf.readUInt32LE(offset + 4)
    const totalEnd = offset + 8 + cSize + (cSize % 2)
    if (fourCC === 'VP8X') hasVp8x = true
    if (fourCC !== 'EXIF') chunks.push(buf.slice(offset, Math.min(totalEnd, buf.length)))
    offset = totalEnd
  }
  if (!hasVp8x && chunks.length) {
    const vp8xData = Buffer.alloc(10)
    vp8xData[0] = 0x12
    const vp8xHeader = Buffer.alloc(8)
    vp8xHeader.write('VP8X', 0, 'ascii')
    vp8xHeader.writeUInt32LE(10, 4)
    chunks.unshift(Buffer.concat([vp8xHeader, vp8xData]))
  }
  chunks.push(exifChunk)
  const body = Buffer.concat(chunks)
  const riffHeader = Buffer.alloc(12)
  riffHeader.write('RIFF', 0, 'ascii')
  riffHeader.writeUInt32LE(4 + body.length, 4)
  riffHeader.write('WEBP', 8, 'ascii')
  fs.writeFileSync(webpPath, Buffer.concat([riffHeader, body]))
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const inputText = (text || m.quoted?.text || m.quoted?.caption || m.quoted?.description || '').trim()
  if (!inputText) return m.reply(`Contoh penggunaan: ${usedPrefix + command} halo halo`)
  const packname = global.packname || global.wm || 'zia-MD'
  const author = global.author || 'zia'
  const stamp = Date.now()
  const gifPath = path.join(tmpdir(), `bratvid_${stamp}.gif`)
  const webpPath = path.join(tmpdir(), `bratvid_${stamp}.webp`)
  try {
    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })
    const res = await axios.get('https://brat.siputzx.my.id/gif', {
      params: { text: inputText, background: '#ffffff', color: '#000000', blur: 2, emojiStyle: 'apple', delay: 500, endDelay: 1000 },
      responseType: 'arraybuffer',
      timeout: 20000
    })
    fs.writeFileSync(gifPath, Buffer.from(res.data))
    await new Promise((resolve, reject) => {
      const cmd = `ffmpeg -y -i "${gifPath}" -vf "scale=512:512:force_original_aspect_ratio=decrease,fps=15" -loop 0 -an -vsync 0 -c:v libwebp "${webpPath}"`
      exec(cmd, (err) => (err ? reject(err) : resolve()))
    })
    addWebpExif(webpPath, packname, author)
    await conn.sendMessage(m.chat, { sticker: fs.readFileSync(webpPath) }, { quoted: m })
    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
  } catch (e) {
    console.error('[BRATVID GIF ERROR]', e)
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
    return m.reply(`Gagal membuat stiker animasi: ${e && e.message ? e.message : e}`)
  } finally {
    try { if (fs.existsSync(gifPath)) fs.unlinkSync(gifPath) } catch (_) {}
    try { if (fs.existsSync(webpPath)) fs.unlinkSync(webpPath) } catch (_) {}
  }
}

handler.command = /^(bratvid|bratvideo)$/i
handler.help = ['bratvid <teks>']
handler.tags = ['sticker']
handler.limit = 5
handler.register = false

module.exports = handler
