const axios = require('axios')

let mem = []

async function islam(q) {
  try {
    const { data } = await axios.post(
      'https://chatilmv2-ehfaf4dxccg4dde2.eastus2-01.azurewebsites.net/api/v1/context-in-usage',
      {
        messages: [...mem, { role: 'user', content: q }],
        referrer: 'IslamCity',
        stream: true
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      }
    )

    const result = data
      .split('\n')
      .map(v => {
        try { 
          return JSON.parse(v)?.choices?.[0]?.delta?.content || '' 
        } catch { 
          return '' 
        }
      })
      .join('')
      .trim()

    mem.push(
      { role: 'user', content: q },
      { role: 'assistant', content: result }
    )

    if (mem.length > 20) {
      mem = mem.slice(-20)
    }

    return {
      status: true,
      result: result
    }

  } catch (e) {
    return { 
      status: false, 
      message: e.message 
    }
  }
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) throw `Contoh: ${usedPrefix + command} siapakah nama ayah nabi Muhammad?`

  await conn.sendMessage(m.chat, {
    react: {
      text: '🕒',
      key: m.key
    }
  })

  try {
    let res = await islam(text)

    if (!res.status) {
      throw res.message || 'Gagal mendapatkan jawaban'
    }

    let caption = `*ISLAMIC AI*\n\n`
    caption += `${res.result}\n\n`
    caption += `_Powered by IslamCity AI_`

    await conn.sendMessage(m.chat, {
      text: caption,
      contextInfo: {
        externalAdReply: {
          title: 'Islam City AI',
          body: 'Tanya Jawab Seputar Islam',
          thumbnailUrl: 'https://telegra.ph/file/c1e45131e3702d2150d2f.jpg',
          sourceUrl: 'https://islamcity.org',
          mediaType: 1,
          renderLargerThumbnail: true
        }
      }
    }, { quoted: m })

    await conn.sendMessage(m.chat, {
      react: {
        text: '✅',
        key: m.key
      }
    })

  } catch (e) {
    await conn.sendMessage(m.chat, {
      react: {
        text: '❌',
        key: m.key
      }
    })

    throw `Error: ${e.message || e}`
  }
}

handler.help = ['islam <pertanyaan>']
handler.tags = ['islam']
handler.command = /^(islam|islamic|tanyaislam)$/i

handler.limit = true
handler.register = true

module.exports = handler