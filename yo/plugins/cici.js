const axios = require('axios')

let handler = async (m, { text }) => {
  if (!text)
    return m.reply(
      'Masukkan teks untuk Cici AI!\n\nContoh:\n.cici halo'
    )

  const apikey = 'tesApi'
  const apiUrl =
    'https://kelvdraapi.domku.xyz/ai/cici?text=' +
    encodeURIComponent(text) +
    '&apikey=' +
    apikey

  try {
    await m.reply('🤖 Cici sedang berpikir...')

    const { data } = await axios.get(apiUrl, {
      timeout: 60_000,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36',
        Accept: 'application/json'
      }
    })

    if (!data || !data.status || !data.result?.chat)
      throw 'API_ERROR'

    await m.reply(data.result.chat)

  } catch (e) {
    console.error('[CICI ERROR]', e?.response?.data || e)
    await m.reply('❌ Cici gagal membalas.\nCoba lagi nanti.')
  }
}

handler.help = ['cici <teks>']
handler.tags = ['ai']
handler.command = /^cici$/i
handler.limit = true
handler.register = true

module.exports = handler