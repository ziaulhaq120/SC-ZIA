/* plugins  threads
  type cjs
   code prompt ai by ZIA ULHAQ  
   *SUMBER*
https://whatsapp.com/channel/0029Vb68QKB9xVJjlEm6Un1X 
*/
   


const axios = require('axios')

let handler = async (m, { conn, text, command, usedPrefix }) => {
  if (!text) return m.reply(`Contoh:\n${usedPrefix + command} https://www.threads.net/@username/post/xxxxx`)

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

  await conn.sendMessage(m.chat, {
    text: ' ᴛᴜɴɢɢᴜ sᴇʙᴇɴᴛᴀʀ sᴀʏᴀɴɢ.',
    contextInfo: {
      participant: '0@s.whatsapp.net',
      remoteJid: 'status@broadcast'
    }
  }, { quoted: quotedStatus })

  try {
    const api = `https://api.ziaul.my.id/api/downloader/threadsdl?url=${encodeURIComponent(text)}`
    const { data } = await axios.get(api)

    if (!data?.status || !data.data?.urls || data.data.urls.length === 0)
      return m.reply('ᴇʀʀᴏʀ sᴀʏᴀɴɢ.')

    const urls = data.data.urls
    const isVideo = data.data.type === 'video'

    for (let url of urls) {
      if (isVideo) {
        await conn.sendMessage(m.chat, {
          video: { url },
          caption: 'ɴɪʜ ᴠɪᴅᴇᴏɴʏᴀ sᴀʏᴀɴɢ.'
        }, { quoted: quotedStatus })
      } else {
        await conn.sendMessage(m.chat, {
          image: { url },
          caption: 'ɴɪʜ ᴠɪᴅᴇᴏɴʏᴀ sᴀʏᴀɴɢ.'
        }, { quoted: quotedStatus })
      }
    }

  } catch (err) {
    console.error(err)
    m.reply('njirr error 😂.')
  }
}

handler.help = ['threads', 'threadsdl']
handler.tags = ['downloader']
handler.command = /^threads(dl)?$/i
handler.register = true;
handler.limit = 5;

module.exports = handler