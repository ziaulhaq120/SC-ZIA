/* plugins  grok  type cjs
  tqto kiuur
   code  by ZIA ULHAQ
   *SUMBER*
https://whatsapp.com/channel/0029VbB2nGuDZ4LWVu9nlY1h
   ai yang buat bang jadi gak kaku tangan ku coding😹
  */


const axios = require('axios')

let handler = async (m, { text, usedPrefix, command }) => {
  if (!text) throw `Masukkan pertanyaan!\n\nContoh:\n${usedPrefix + command} siapa presiden indonesia?`

  try {
    const { data } = await axios.get(`https://api.privatezia.biz.id/api/ai/grok`, {
      params: {
        query: text,
        model: 'deepseek-r1'
      }
    })

    if (!data.status || !data.result) throw '⚠️ Gagal mendapatkan respon.'

    m.reply(data.result)
  } catch (e) {
    console.error(e)
    throw `⚠️ Terjadi kesalahan saat mengambil data dari AI.`
  }
}

handler.help = ['grok <teks>']
handler.tags = ['ai']
handler.command = /^grok$/i
handler.register = true;
handler.limit = 5;

module.exports = handler