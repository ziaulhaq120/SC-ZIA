/* plugins  llama
  type cjs
  tqto kiuur 
   code  by ZIA ULHAQ
   *SUMBER*
https://whatsapp.com/channel/0029VbB2nGuDZ4LWVu9nlY1h
   ai yang buat bang jadi gak kaku tangan ku coding*/


const fetch = require('node-fetch')

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    throw `Masukkan pertanyaan atau perintah!\n\n*Contoh:* ${usedPrefix + command} jelaskan teori relativitas.`
  }

  await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

  try {
    const url = `https://api.privatezia.biz.id/api/ai/ai-ask?query=${encodeURIComponent(text)}&model=Llama%203.1%20(Pro)`
    const res = await fetch(url, { headers: { Accept: 'application/json' } })
    const data = await res.json()

    if (!data.status || !data.result) {
      throw new Error('Respon dari Llama tidak valid.')
    }

    const response = `🦙 *Llama 3.1 (Pro)*\n\n${data.result}`
    await conn.sendMessage(m.chat, { text: response })
    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })

  } catch (e) {
    console.log('[LLAMA ERROR]', e)
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })
    throw '❌ Gagal mengambil respon dari Llama. Coba lagi nanti.'
  }
}

handler.help = ['llama']
handler.tags = ['ai']
handler.command = /^llama$/i
handler.register = true;
handler.limit = 5;

module.exports = handler