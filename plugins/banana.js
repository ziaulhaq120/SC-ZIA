const axios = require("axios")
const fs = require("fs")
const path = require("path")

const API_KEY = "AIzaSyBD2XCSn8K2kPzcunBmdGxix3Zb79yPLnU"

let handler = async (m, { conn, text, prefix, command }) => {
  try {
    const prompt = text || "Create a picture of a nano banana dish in a fancy restaurant with a Gemini theme"

    await conn.sendMessage(m.chat, {
      react: { text: "⏳", key: m.key }
    })

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${API_KEY}`

    const payload = {
      contents: [
        {
          parts: [{ text: prompt }]
        }
      ]
    }

    const res = await axios.post(url, payload, {
      headers: { "Content-Type": "application/json" }
    })

    const parts = res.data?.candidates?.[0]?.content?.parts
    if (!parts) throw "Tidak ada response image"

    let imageBuffer
    for (const part of parts) {
      if (part.inlineData?.data) {
        imageBuffer = Buffer.from(part.inlineData.data, "base64")
        break
      }
    }

    if (!imageBuffer) throw "AI tidak menghasilkan gambar"

    const tmpDir = path.join(process.cwd(), "tmp")
    if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir)

    const filePath = path.join(tmpDir, `gemini_${Date.now()}.png`)
    fs.writeFileSync(filePath, imageBuffer)

    await conn.sendMessage(
      m.chat,
      {
        image: { url: filePath },
        caption: `✨ *Gemini Image Generated*\n\n📝 Prompt:\n${prompt}`
      },
      { quoted: m }
    )

    await conn.sendMessage(m.chat, {
      react: { text: "✅", key: m.key }
    })

    setTimeout(() => {
      try { fs.unlinkSync(filePath) } catch {}
    }, 30000)

  } catch (e) {
    console.error(e)
    await conn.sendMessage(m.chat, {
      react: { text: "❌", key: m.key }
    })
    m.reply(`❌ Error:\n${e?.response?.data?.error?.message || e}`)
  }
}

handler.help = ["banana <prompt>"]
handler.tags = ["ai", "image"]
handler.command = ["banana", "geminiimg", "geminiimage"]
handler.limit = true

module.exports = handler