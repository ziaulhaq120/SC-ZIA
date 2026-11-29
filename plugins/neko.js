const axios = require('axios');

let handler = async (m, { conn }) => {
  try {
    const res = await axios.get('https://nekos.best/api/v2/neko');
    const data = res.data;

    if (!data || !data.results || !data.results[0] || !data.results[0].url) {
      throw 'Gagal mengambil gambar neko.';
    }

    const imageUrl = data.results[0].url;

    await conn.sendMessage(m.chat, {
      image: { url: imageUrl },
      caption: '*Neko nya nih~*'
    }, { quoted: m });

  } catch (err) {
    console.error(err);
    m.reply('Gagal mengambil gambar neko. Coba lagi nanti.');
  }
};

handler.help = ['neko'];
handler.tags = ['anime'];
handler.command = /^neko$/i;
handler.limit = true;

module.exports = handler;