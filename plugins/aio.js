const axios = require('axios');
const https = require('https');

let handler = async (m, { conn, text }) => {
  if (!text) throw `Contoh:\n.aio https://tiktok.com/...`;

  await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });

  try {
    const agent = new https.Agent({ rejectUnauthorized: false });
    let api;

    if (/tiktok\.com|vm\.tiktok\.com/i.test(text)) {
      api = `https://api.privatezia.biz.id/api/downloader/tiktok?url=${encodeURIComponent(text)}`;
    } else if (/youtube\.com|youtu\.be/i.test(text)) {
      api = `https://api.privatezia.biz.id/api/downloader/ytplaymp4?query=${encodeURIComponent(text)}`;
    } else {
      api = `https://api.privatezia.biz.id/api/downloader/universal?url=${encodeURIComponent(text)}`;
    }

    const res = await axios.get(api, { httpsAgent: agent });
    const data = res.data?.data || res.data?.result;
    if (!data) throw '❌ Gagal mengambil media.';

    const caption = `📥 *MEDIA DITEMUKAN*\n\n📌 *Judul:* ${data.title || '-'}`;

    if (data.image && Array.isArray(data.image)) {
      for (let img of data.image.slice(0, 5)) {
        await conn.sendFile(m.chat, img, 'slide.jpg', caption, m);
      }
    }

    if (data.no_watermark) {
      await conn.sendFile(m.chat, data.no_watermark, 'video.mp4', caption, m);
    } else if (data.video) {
      await conn.sendFile(m.chat, data.video.url || data.video, 'video.mp4', caption, m);
    }

    if (data.music) {
      await conn.sendMessage(m.chat, {
        audio: { url: data.music },
        mimetype: 'audio/mpeg'
      }, { quoted: m });
    }

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

  } catch (err) {
    console.error(err);
    await conn.sendMessage(m.chat, { react: { text: '⚠️', key: m.key } });
    m.reply('⚠️ Gagal mengambil media. Pastikan URL valid dan konten publik.');
  }
};

handler.help = ['aio'];
handler.tags = ['downloader'];
handler.command = /^aio$/i;
handler.limit = 5;
handler.register = true;

module.exports = handler;