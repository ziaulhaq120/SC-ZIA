const axios = require("axios")
const FormData = require("form-data")
const crypto = require("crypto")
const uploadImage = require('../lib/uploadImage')

let handler = async (m, { conn, usedPrefix, command }) => {
  if (!m.quoted && !m.msg?.mimetype)
    return m.reply(`📸 Kirim atau reply gambar dengan caption *${usedPrefix + command}*`)

  try {
    let q = m.quoted ? m.quoted : m
    let mime = (q.msg || q).mimetype || ''
    if (!mime.startsWith('image/')) return m.reply('❌ Itu bukan gambar.')

    let img = await q.download()
    let url = await uploadImage(img)

    m.reply('⏳ Sedang memproses unblur gambar... Mohon tunggu.')

    const buffer = Buffer.from(img)
    const serial = crypto.randomBytes(16).toString("hex")
    const fname = `Image_${crypto.randomBytes(6).toString("hex")}.jpg`
    const form = new FormData()
    form.append("original_image_file", buffer, { filename: fname, contentType: "image/jpeg" })
    form.append("scale_factor", 2)
    form.append("upscale_type", "image-upscale")

    const headers = { ...form.getHeaders(), "product-serial": serial }

    const create = await axios.post("https://api.unblurimage.ai/api/imgupscaler/v2/ai-image-unblur/create-job", form, { headers })
    const jobId = create.data?.result?.job_id
    if (!jobId) throw new Error("Job ID tidak ditemukan.")

    let output, done = false
    const timeout = Date.now() + 180000 // maksimal 3 menit
    while (!done && Date.now() < timeout) {
      const poll = await axios.get(`https://api.unblurimage.ai/api/imgupscaler/v2/ai-image-unblur/get-job/${jobId}`, { headers })
      if (poll.data.code === 100000 && poll.data.result?.output_url?.[0]) {
        output = poll.data.result.output_url[0]
        done = true
      } else {
        await new Promise(r => setTimeout(r, 3000))
      }
    }

    if (!output) return m.reply('❌ Gagal mendapatkan hasil unblur.')

    await conn.sendMessage(m.chat, {
      image: { url: output },
      caption: '✅ *Hasilnya*'
    }, { quoted: m })

  } catch (e) {
    console.error(e)
    m.reply('❌ Terjadi kesalahan saat memproses gambar.')
  }
}

handler.help = ['unblur']
handler.command = ['unblur']
handler.tags = ['ai']
module.exports = handler