const axios = require("axios")
const FormData = require("form-data")

const sleep = ms => new Promise(r => setTimeout(r, ms))

async function uploadToUguu(buffer) {
  const form = new FormData()
  form.append("files[]", buffer, "image.jpg")

  const { data } = await axios.post("https://uguu.se/upload.php", form, {
    headers: form.getHeaders()
  })

  return data.files[0].url
}

let handler = async (m, { conn }) => {
  try {
    let q = m.quoted ? m.quoted : m
    let mime = (q.msg || q).mimetype || q.mimetype || ""

    if (!/image/i.test(mime)) throw "Reply gambar yang mau dihitamkan"

    await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } })

    let media = await q.download()
    let imageUrl = await uploadToUguu(media)

    let prompt = "buatkan wajahnya jadi warna hitam dan kulit nya seperti lengan tampa merubah wajahnya.hitamkan anime dan manusia"

    let { data } = await axios.get(
      `https://chocomilk.amira.us.kg/v1/i2i/nano-banana?prompt=${encodeURIComponent(prompt)}&image=${encodeURIComponent(imageUrl)}`
    )

    if (!data.success) throw data

    let taskId = data.data.taskId

    await sleep(6000)

    let resultUrl
    for (let i = 0; i < 10; i++) {
      await sleep(4000)

      let check = await axios.get(
        `https://chocomilk.amira.us.kg/v1/i2i/nano-banana?task=${taskId}`
      )

      if (check.data?.data?.state === "success") {
        resultUrl = check.data.data.images[0]
        break
      }
    }

    if (!resultUrl) throw "Proses timeout, coba lagi."

    let img = await axios.get(resultUrl, { responseType: "arraybuffer" })

    await conn.sendMessage(
      m.chat,
      {
        image: Buffer.from(img.data),
        caption: "✅ Berhasil dihitamkan"
      },
      { quoted: m }
    )

    await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } })

  } catch (e) {
    console.log(e.response?.data || e)
    throw JSON.stringify(e.response?.data || e, null, 2)
  }
}

handler.help = ["hitamkan (reply image)"]
handler.tags = ["ai"]
handler.command = /^(hitamkan|hitam|hytamkan)$/i
handler.limit = true
handler.register = true

module.exports = handler