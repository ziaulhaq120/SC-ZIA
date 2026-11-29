const axios = require('axios')
const yts = require('yt-search')

// Fungsi bantuan untuk memformat angka (contoh: 1.2M views)
function formatViews(views) {
    if (!views) return '0'
    if (views >= 1000000) return (views / 1000000).toFixed(1) + 'M'
    if (views >= 1000) return (views / 1000).toFixed(1) + 'K'
    return views.toString()
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    return m.reply(`Masukin judul lagu atau link YouTube!\n\nContoh:\n${usedPrefix + command} bergek cinta dabel`)
  }

  await conn.sendMessage(m.chat, { react: { text: "⏱️", key: m.key } })

  try {
    let videoUrl = text
    let ytData = null

    // 1. Cari di YouTube via yt-search untuk dapat Views, Channel, dll.
    if (!text.includes('youtube.com') && !text.includes('youtu.be')) {
      let search = await yts(text)
      if (!search.videos || search.videos.length === 0) throw new Error("Lagu tidak ditemukan di YouTube.")
      ytData = search.videos[0]
      videoUrl = ytData.url
    } else {
      // Jika user kirim link, kita cari data video berdasarkan URL
      let search = await yts({ video: text })
      if (search) ytData = search
    }

    // ---------------------------------------------------------
    // LANGKAH 2: Ambil Info Video & Key dari API ZIAUL
    // ---------------------------------------------------------
    let infoReq = await axios.post('https://ytdl.ziaul.biz.id/api/info', {
      url: videoUrl
    }, {
      headers: { 'Content-Type': 'application/json' }
    })

    let infoData = infoReq.data
    if (!infoData || !infoData.success || !infoData.video) {
      throw new Error("Gagal mengambil data video dari API.")
    }

    let video = infoData.video
    let key = video.key

    // ---------------------------------------------------------
    // LANGKAH 3: Ambil Link Download Audio
    // ---------------------------------------------------------
    let downloadReq = await axios.post('https://ytdl.ziaul.biz.id/api/download', {
      key: key,
      quality: "64",
      downloadType: "audio"
    }, {
      headers: { 'Content-Type': 'application/json' }
    })

    let downloadData = downloadReq.data
    if (!downloadData || !downloadData.success || !downloadData.url) {
      throw new Error("API gagal memberikan link download audio.")
    }

    let audioUrl = downloadData.url
    await conn.sendMessage(m.chat, { react: { text: "⬇️", key: m.key } })

    // ---------------------------------------------------------
    // LANGKAH 4: Kirim Pesan Teks + Thumbnail (Caption)
    // ---------------------------------------------------------
    
    // Susun Data untuk Caption
    let title = video.title || ytData?.title || 'Tanpa Judul'
    let duration = video.durationLabel || ytData?.timestamp || '-'
    let views = ytData?.views ? formatViews(ytData.views) + ' views' : '-'
    let channel = ytData?.author?.name || 'YouTube'
    let link = videoUrl
    let thumbnail = video.thumbnail || ytData?.thumbnail

    let caption = `*🎵 YOUTUBE PLAYER*\n\n`
    caption += `📌 *Judul:* ${title}\n`
    caption += `⏱️ *Durasi:* ${duration}\n`
    caption += `👁️ *Tayang:* ${views}\n`
    caption += `📺 *Channel:* ${channel}\n`
    caption += `🔗 *Link:* ${link}\n\n`
    caption += `_Sedang mengirim file audio..._`

    // Kirim Gambar + Caption
    if (thumbnail) {
        try {
            await conn.sendMessage(m.chat, {
                image: { url: thumbnail },
                caption: caption
            }, { quoted: m })
        } catch (e) {
            // Jika thumbnail gagal di-load, kirim teks saja
            console.error("Gagal kirim thumbnail:", e.message)
            await m.reply(caption)
        }
    } else {
        await m.reply(caption)
    }

    // ---------------------------------------------------------
    // LANGKAH 5: Kirim Audio & Dokumen
    // ---------------------------------------------------------
    await conn.sendMessage(m.chat, {
      audio: { url: audioUrl },
      mimetype: "audio/mpeg",
      fileName: `${title}.mp3`
    }, { quoted: m })

    await conn.sendMessage(m.chat, {
      document: { url: audioUrl },
      mimetype: "audio/mpeg",
      fileName: `${title}.mp3`
    }, { quoted: m })

    await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } })

  } catch (error) {
    console.error("Error Play:", error.message)
    await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } })
    return m.reply(`❌ Gagal mengambil lagu.\n*Alasan:* ${error.message}\n\nPastikan judul/link benar atau coba lagi nanti.`)
  }
}

handler.help = ["play <judul/link>"]
handler.tags = ["downloader"]
handler.command = /^(play|ytplay)$/i
handler.limit = 5
handler.register = true

module.exports = handler