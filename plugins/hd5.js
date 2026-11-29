const axios = require('axios')

async function upscalingplayground(imgBuffer, modelName) {
  const API = 'https://bookbot-image-upscaling-playground.hf.space/api/predict/'

  const modelMapping = {
    modelx2: 'modelx2',
    'modelx2 25 jxl': 'modelx2.25 JXL',
    modelx4: 'modelx4',
    minecraft_modelx4: 'minecraft_modelx4'
  }

  const selectedModel = modelMapping[modelName.toLowerCase()] || 'modelx4'
  const base64Image = imgBuffer.toString('base64')
  const imageDataUri = `data:image/jpeg;base64,${base64Image}`

  const payload = {
    data: [imageDataUri, selectedModel]
  }

  const res = await axios.post(API, payload, {
    headers: { 'Content-Type': 'application/json' },
    timeout: 120000
  })

  if (!res.data?.data?.[0]) throw 'Respon API tidak valid'

  const result = res.data.data[0]
  const base64Result = result.split(',')[1] || result
  return Buffer.from(base64Result, 'base64')
}

let handler = async (m, { conn, args }) => {
  try {
    let quoted = m.quoted ? m.quoted : m
    let mime = (quoted.msg || quoted).mimetype || ''

    if (!mime.includes('image')) {
      return m.reply(
`Format salah!

Kirim / reply foto dengan:
.hd5 model

Model tersedia:
- modelx2
- modelx2 25 jxl
- modelx4
- minecraft_modelx4`
      )
    }

    let modelName = 'modelx4'
    if (args[0]) {
      const input = args.join(' ').toLowerCase()
      const valid = ['modelx2', 'modelx2 25 jxl', 'modelx4', 'minecraft_modelx4']
      modelName = valid.find(v => v.replace(/\s+/g,'') === input.replace(/\s+/g,'')) || 'modelx4'
    }

    await m.reply('Memproses HD image, tunggu ±30 detik')

    const stream = await quoted.download()
    if (stream.length > 10 * 1024 * 1024) {
      return m.reply('Gambar terlalu besar (maks 10MB)')
    }

    const upscaled = await upscalingplayground(stream, modelName)

    await conn.sendMessage(m.chat, {
      image: upscaled,
      caption: `✅ Upscale selesai\nModel: ${modelName}\nSize: ${(upscaled.length / 1024).toFixed(1)} KB`
    }, { quoted: m })

  } catch (e) {
    console.error('[HD5 ERROR]', e)
    m.reply('Gagal upscale gambar, coba foto lain')
  }
}

handler.help = ['hd5']
handler.tags = ['ai', 'image']
handler.command = /^hd5$/i
handler.limit = 2

module.exports = handler