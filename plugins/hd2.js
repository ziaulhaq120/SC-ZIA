const axios = require("axios")
const fs = require("fs")
const FormData = require("form-data")

const Keyy = "-mY6Nh3EWwV1JihHxpZEGV1hTxe2M_zDyT0i8WNeDV4buW9l02UteD6ZZrlAIO0qf6NhYA"

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function processImage(buffer) {
  try {
    const form = new FormData()
    form.append("file", buffer, { filename: "image.jpg", contentType: "image/jpeg" })

    const uploadRes = await axios.post(
      "https://reaimagine.zipoapps.com/enhance/autoenhance/",
      form,
      {
        headers: {
          ...form.getHeaders(),
          Authorization: Keyy,
          "User-Agent": "Dalvik/2.1.0 (Linux; U; Android 10; Redmi Note 5 Pro Build/QQ3A.200805.001)",
        },
      }
    )

    const name = uploadRes.headers["name"] || uploadRes.data?.name
    if (!name) throw new Error("Gagal ambil 'name' dari upload response")

    let attempts = 0
    const maxAttempts = 20

    while (attempts < maxAttempts) {
      attempts++
      try {
        const res = await axios.post(
          "https://reaimagine.zipoapps.com/enhance/request_res/",
          null,
          {
            headers: {
              name,
              app: "enhanceit",
              ad: "0",
              Authorization: Keyy,
              "Content-Type": "application/x-www-form-urlencoded",
              "User-Agent": "Dalvik/2.1.0 (Linux; U; Android 10; Redmi Note 5 Pro Build/QQ3A.200805.001)",
            },
            responseType: "arraybuffer",
            validateStatus: () => true,
          }
        )

        if (res.status === 200 && res.data && res.data.length > 0) {
          return Buffer.from(res.data)
        }
      } catch {}

      await sleep(5000)
    }

    throw new Error("Gagal dapat hasil setelah banyak percobaan.")
  } catch (err) {
    throw err
  }
}

let handler = async (m, { conn }) => {
  let q = m.quoted ? m.quoted : m
  let mime = (q.msg || q).mimetype || ""

  if (!/image\/(jpe?g|png|webp)/.test(mime)) {
    throw "📸 Kirim atau reply gambar dengan caption *.hd2*"
  }

  let img = await q.download()
  if (!img) throw "❌ Gagal download media"

  m.reply("_⏳ Sedang meningkatkan kualitas gambar..._")
  try {
    let hasil = await processImage(img)
    await conn.sendMessage(
      m.chat,
      {
        image: hasil,
        mimetype: "image/jpeg",
        caption: "✅ Gambar berhasil di-HD-kan!"
      },
      { quoted: m }
    )
  } catch (e) {
    m.reply("❌ Error: " + e.message)
  }
}

handler.help = ["hd2"]
handler.tags = ["tools"]
handler.command = /^hd2$/i

module.exports = handler