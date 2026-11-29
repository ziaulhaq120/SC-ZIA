/*
- Name : Play ( SoundCloud v2 )
- Deks : Pakai API PrivateZia
- Follow Bang : https://whatsapp.com/channel/0029Vb6D8o67YSd1UzflqU1d
*/

const axios = require('axios')

async function getSoundCloudInfo(query) {
  const response = await axios.get('https://api.privatezia.biz.id/api/downloader/playsoundcloud', {
    params: { query }
  })

  if (response.data?.status && response.data?.result) {
    return response.data.result
  } else {
    return null
  }
}

let handler = async (m, { conn, args }) => {
  try {
    if (!args[0]) return m.reply('Mw Cari Lagu Apa')

    m.reply('Searching...')

    const result = await getSoundCloudInfo(args.join(' '))
    if (!result) return m.reply('Gagal menemukan lagu.')

    let text = `*°${result.title}*

Author: ${result.author.username}
Followers: ${result.author.followers}
Likes: ${result.author.likes}
Country : ${result.author.country || 'Unknown'}
Verified : ${result.author.verified ? 'Yes' : 'No'}
Created : ${result.author.created_at}
Link : ${result.author.permalink}

> Please Wait Sending Audio`

    if (result.thumbnail) {
      await conn.sendMessage(m.chat, {
        image: { url: result.thumbnail },
        caption: text
      }, { quoted: m })
    } else {
      await m.reply(text)
    }

    await conn.sendMessage(m.chat, {
      audio: { url: result.url },
      mimetype: 'audio/mpeg',
      fileName: `${result.title}.mp3`
    }, { quoted: m })

  } catch (e) {
    m.reply(`Error: ${e.message}`)
  }
}

handler.help = ['playsoundcloud']
handler.command = ['playsoundcloud', 'playsc']
handler.tags = ['downloader']

module.exports = handler