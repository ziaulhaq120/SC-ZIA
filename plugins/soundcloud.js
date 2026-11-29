const axios = require('axios')

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    throw `Masukkan URL SoundCloud!\n\n*Contoh:* ${usedPrefix + command} https://m.soundcloud.com/hoang-phuc-195492892/mu-a-ro-i-va-o-pho-ng-remix`
  }

  await conn.sendMessage(m.chat, { react: { text: '⏳' }, key: m.key })

  try {
    const api = `https://api.privatezia.biz.id/api/downloader/soundcloud?url=${encodeURIComponent(text)}`
    const { data } = await axios.get(api)

    if (!data.status || !data.result?.url) {
      throw new Error('Gagal mendapatkan link download SoundCloud.')
    }

    const { title, url, thumbnail, author } = data.result

    const caption = `🎶 *SoundCloud Downloader*\n\n🎵 *Title:* ${title}\n👤 *Author:* ${author?.username || '-'}\n🌍 *Country:* ${author?.country || '-'}\n🔗 *Profile:* ${author?.permalink || '-'}`

    await conn.sendFile(m.chat, thumbnail, 'sc.jpg', caption, m)

    let audioBuffer = await axios.get(url, { responseType: 'arraybuffer' }).then(res => res.data)

    await conn.sendMessage(m.chat, {
      audio: audioBuffer,
      mimetype: 'audio/mpeg',
      fileName: `${title}.mp3`,
      ptt: false
    }, { quoted: m })

    await conn.sendMessage(m.chat, { react: { text: '✅' }, key: m.key })

  } catch (e) {
    console.error('[SOUNDCLOUD ERROR]', e)
    await conn.sendMessage(m.chat, { react: { text: '❌' }, key: m.key })
    throw `❌ Gagal mengunduh lagu dari SoundCloud.\n\n*Error:* ${e.message || e}`
  }
}

handler.help = ['soundcloud']
handler.tags = ['downloader']
handler.command = /^soundcloud$/i
handler.limit = true

module.exports = handler