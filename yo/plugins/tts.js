const axios = require('axios')

const handler = async (m, { conn, text }) => {
  if (!text) return m.reply('⚠️ Masukkan teks yang ingin diubah jadi suara.\n\nContoh:\n.tts halo kak aku Zia!')

  const wait = await m.reply('⏳ Tunggu sebentar kak, lagi aku ubah teks jadi suara...')

  try {
    const res = await axios.get(`https://api.privatezia.biz.id/api/tts/tts?text=${encodeURIComponent(text)}`)
    if (!res.data || !res.data.data) throw new Error('Tidak ada hasil audio.')

    const audioUrl = res.data.data
    const audio = await axios.get(audioUrl, { responseType: 'arraybuffer' })

    await conn.sendMessage(
      m.chat,
      {
        audio: Buffer.from(audio.data),
        mimetype: 'audio/mpeg',
        ptt: false,
        fileName: 'tts.mp3',
        caption: '🎙️ ɪɴɪ ʜᴀsɪʟɴʏᴀ ᴋᴀᴋ'
      },
      { quoted: wait }
    )
  } catch (e) {
    console.error(e)
    m.reply('❌ Terjadi kesalahan saat mengambil suara.')
  }
}

handler.help = ['tts']
handler.tags = ['tools']
handler.command = /^tts$/i

module.exports = handler