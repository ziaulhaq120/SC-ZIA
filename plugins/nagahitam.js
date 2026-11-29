const axios = require('axios');

let handler = async (m, { conn }) => {
  try {
    await conn.sendMessage(m.chat, {
      react: { text: '⏳', key: m.key }
    });

    const videoUrl = 'https://files.catbox.moe/nr3wwe.mp4';
    const { data } = await axios.get(videoUrl, { responseType: 'arraybuffer' });

    await conn.sendMessage(m.chat, {
      video: data,
      mimetype: 'video/mp4',
      caption: `🐉 *Naga Hitam Telah Bangkit!*\n\n> Nih Fahri, Naga Hitam kamu 🐲`
    }, { quoted: m });

    await conn.sendMessage(m.chat, {
      react: { text: '✅', key: m.key }
    });

  } catch (e) {
    console.error(e);
    await conn.sendMessage(m.chat, {
      react: { text: '❌', key: m.key }
    });
    m.reply('❌ Gagal mengirim video Naga Hitam.');
  }
};

handler.command = /^nagahitam$/i;
handler.help = ['nagahitam'];
handler.tags = ['fun'];
handler.limit = true;

module.exports = handler;