const axios = require('axios')

const handler = async (m, { conn, text, command }) => {
  if (!text) return m.reply(`Masukkan pertanyaan atau perintah AI.\nContoh: .${command} sejarah aceh`)

  try {
    const api = `https://api-zia-six.vercel.app/ai/luminai?text=${encodeURIComponent(text)}`
    const { data } = await axios.get(api)

    if (!data.status || !data.result) {
      return m.reply('Gagal mendapatkan respon dari AI.')
    }

    m.reply(data.result)

  } catch (err) {
    console.error(err)
    m.reply('Terjadi kesalahan saat mengakses API LuminAI.')
  }
}

handler.help = ['luminai <teks>']
handler.tags = ['ai']
handler.command = /^luminai$/i

module.exports = handler