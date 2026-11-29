const { play: playV1 } = require('../lib/ytdl')
const { play: playV2 } = require('../lib/ytdl2')
const fs = require("fs")
const fetch = require("node-fetch")
const FormData = require("form-data")

let handler = async (m, { conn }) => {
  let q = m.quoted ? m.quoted : m
  let mime = (q.msg || q).mimetype || ""

  if (!mime) throw "Reply audio dulu."
  if (!/audio/.test(mime)) throw "Harus audio."

  let media = await q.download?.()
  let filePath = `./tmp/${Date.now()}.mp3`
  fs.writeFileSync(filePath, media)

  let hasil = null

  try {
    for (let i = 1; i <= 3; i++) {
      let form = new FormData()
      form.append("file", fs.createReadStream(filePath))

      let res = await fetch("https://songfinder.gg/api/recognize/file", {
        method: "POST",
        headers: {
          "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Mobile Safari/537.36",
          "Accept": "*/*",
          "Origin": "https://songfinder.gg",
          "Referer": "https://songfinder.gg/",
          "Accept-Language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7",
          "Cookie": "cf_clearance=lYSubxcDvBJR48dJ3GEnd7J3ul0Lk6c5u9VZHsDw.Ao-1771679354-1.2.1.1-RilCQKNebhWf7.9zJYiBfdshDEcxi8WlRUzHGR.1TRPYc030Wt5qMEWH50x1dukECZ9q2ADyxqYH7A.jJmIwbFtcc8VOWONyenb3L6Ug4mW2pO.UcMkPg7t9kZ8P.j1Zx3EXI2Ly2W66nYzGUHpR.MxdaOBcOjQJxiAw5DcaH_bDzQ7alKsT.uTBM8m140F49.UxAPNcYj3wCkI3Sm8JYIAgZ3TEFUSW_9V7xtbMcNY"
        },
        body: form
      })

      let json = await res.json()

      if (json?.success) {
        hasil = json
        break
      }

      await new Promise(r => setTimeout(r, 1500))
    }

    if (!hasil) throw "Gagal mendeteksi lagu setelah 3x percobaan."

    let t = hasil.track
    let searchQuery = `${t.title} ${t.artist}`

    conn.sendMessage(m.chat, { react: { text: '🕛', key: m.key } })

    let audioResult = null
    let source = ''

    try {
      let resultV1 = await playV1(searchQuery)
      if (resultV1?.status && resultV1?.data?.downloadUrl) {
        let audioRes = await fetch(resultV1.data.downloadUrl)
        if (audioRes.ok) {
          let audioBuffer = await audioRes.buffer()
          audioResult = {
            title: resultV1.data.title,
            buffer: audioBuffer,
            duration: resultV1.data.duration,
            sizeMB: (audioBuffer.length / (1024 * 1024)).toFixed(2)
          }
          source = 'ytdl v1'
        } else {
          throw new Error(`HTTP ${audioRes.status}`)
        }
      } else {
        throw new Error(resultV1?.message || 'Gagal dari ytdl v1')
      }
    } catch (e) {
      console.log('ytdl v1 gagal, coba ytdl v2...')

      try {
        let resultV2 = await playV2(searchQuery)
        if (resultV2?.status && resultV2?.data?.buffer) {
          audioResult = {
            title: resultV2.data.title,
            buffer: resultV2.data.buffer,
            duration: resultV2.data.duration,
            sizeMB: resultV2.data.sizeMB
          }
          source = 'ytdl v2'
        } else {
          throw new Error(resultV2?.error || 'Gagal dari ytdl v2')
        }
      } catch (e2) {
        console.log(`ytdl v2 error: ${e2.message}`)
      }
    }

    if (!audioResult) {
      await conn.sendMessage(m.chat, { text: '❌ Gagal mendownload audio' }, { quoted: m })
      return
    }

    await conn.sendMessage(m.chat, {
      audio: audioResult.buffer,
      mimetype: 'audio/mpeg',
      fileName: `${audioResult.title}.mp3`,
      contextInfo: {
        externalAdReply: {
          title: `${audioResult.title}`,
          body: `${t.artist} - ${t.album}`,
          thumbnailUrl: t.coverArt,
          sourceUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}`,
          mediaType: 1,
          renderLargerThumbnail: true
        }
      }
    }, { quoted: m })

    await conn.sendMessage(m.chat, {
      document: audioResult.buffer,
      mimetype: 'audio/mpeg',
      fileName: `${audioResult.title}.mp3`
    }, { quoted: m })

    conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })

  } catch (e) {
    throw `Error: ${e}`
  } finally {
    fs.unlinkSync(filePath)
  }
}

handler.help = ["whatmusic"]
handler.tags = ["tools"]
handler.command = /^(whatmusic|findsong|tebaklagu)$/i

module.exports = handler