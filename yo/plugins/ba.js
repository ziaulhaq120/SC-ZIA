const axios = require("axios");

let handler = async (m, { conn }) => {
  m.reply(global.wait);

  try {
    const res = await axios.get('https://api.ziapanelku.my.id/random/ba', {
      responseType: 'arraybuffer',
      timeout: 10000
    });

    await conn.sendFile(m.chat, res.data, 'ba.jpg', '✨ Random BA for you!', m);
  } catch (err) {
    console.error('ba.js error:', err);
    m.reply('❌ Gagal mengambil gambar dari API.');
  }
};

handler.help = ['ba'];
handler.tags = ['random'];
handler.command = /^ba$/i;
handler.limit = true;

module.exports = handler;