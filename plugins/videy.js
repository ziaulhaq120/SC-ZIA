const axios = require('axios');

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text || !text.includes('videy.co')) {
    throw `Contoh:\n${usedPrefix + command} https://videy.co/v?id=QtZ8jT1X1`;
  }

  m.reply(global.wait);

  try {
    const apiUrl = `https://apii-kurumi.biz.id/api/videy?url=${encodeURIComponent(text)}`;
    const res = await axios.get(apiUrl, { timeout: 10000 });

    const result = res.data;

    if (res.status !== 200 || !result || !result.videoUrl) {
      throw new Error(result.message || 'Link video tidak ditemukan.');
    }

    await conn.sendMessage(m.chat, {
      video: { url: result.videoUrl },
      caption: `✅ Video berhasil didapatkan!\n\n🎥 Sumber: Videy.co`,
      mimetype: 'video/mp4'
    }, { quoted: m });

  } catch (err) {
    console.error('videy.js error:', err);
    m.reply('❌ Gagal mengambil video dari Videy.');
  }
};

handler.help = ['videy <url>'];
handler.tags = ['downloader'];
handler.command = /^videy$/i;
handler.limit = true;
handler.register = true;

module.exports = handler;