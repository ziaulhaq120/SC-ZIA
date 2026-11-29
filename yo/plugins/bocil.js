const axios = require('axios');

const handler = async (m, { conn }) => {
  try {
    m.reply('Sabar bang, nyariin video bocil dulu...');

    const res = await axios({
      method: 'get',
      url: 'https://api.vreden.my.id/api/bocil',
      responseType: 'arraybuffer'
    });

    await conn.sendMessage(m.chat, {
      video: res.data,
      caption: 'Nih video bocilnya bang.'
    }, { quoted: m });
  } catch (e) {
    console.error(e);
    m.reply('Gagal ngambil video bocil.');
  }
};

handler.help = ['bocil'];
handler.tags = ['random'];
handler.command = /^bocil$/i;

module.exports = handler;