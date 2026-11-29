const axios = require('axios')
const yts = require('yt-search')

let handler = async (m, { conn, text }) => {
  if (!text) {
    return conn.sendMessage(
      m.chat,
      { text: 'Masukkan judul video!' },
      { quoted: m }
    )
  }

  const quotedStatus = {
    key: {
      remoteJid: 'status@broadcast',
      fromMe: false,
      id: 'ZIA-STATUS',
      participant: '0@s.whatsapp.net'
    },
    message: {
      conversation: 'kontak'
    }
  }

  await conn.sendMessage(
    m.chat,
    {
      text: 'wait..',
      contextInfo: {
        participant: '0@s.whatsapp.net',
        remoteJid: 'status@broadcast'
      }
    },
    { quoted: quotedStatus }
  )

  try {
    const search = await yts(text)
    if (!search.videos || !search.videos.length) throw 'Video tidak ditemukan'

    const video = search.videos[0]

    const apiUrl = `https://apiziaul.vercel.app/api/downloader/ytplaymp4?query=${encodeURIComponent(video.title)}`
    const { data } = await axios.get(apiUrl)

    if (!data.status) throw 'API error'

    const res = data.result

    let caption = `
${res.title}

Durasi: ${res.duration}
Quality: ${res.quality}
Views: ${res.views}
Uploader: ${res.uploader.name}
`.trim()

    await conn.sendMessage(
      m.chat,
      {
        video: { url: res.downloadUrl },
        caption,
        contextInfo: {
          participant: '0@s.whatsapp.net',
          remoteJid: 'status@broadcast'
        }
      },
      { quoted: quotedStatus }
    )

  } catch (err) {
    console.error(err)
    await conn.sendMessage(
      m.chat,
      { text: 'Gagal mengambil video.' },
      { quoted: quotedStatus }
    )
  }
}

handler.help = ['playvid <query>']
handler.tags = ['downloader']
handler.command = /^playvid$/i
handler.limit = 5;
handler.register = true;

module.exports = handler