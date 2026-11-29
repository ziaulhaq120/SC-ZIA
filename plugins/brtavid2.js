const axios = require('axios');

let handler = async (m, { conn, text, command }) => {
  if (!text) return m.reply('Teksnya mana?');

  try {
    await m.reply('Sedang proses ubah ke sticker video...');

    let brat = `https://fgsi-brat.hf.space/?text=${encodeURIComponent(text)}&isVideo=true`;
    let response = await axios.get(brat, { responseType: 'arraybuffer' });

    let buffer = response.data;

    await conn.sendMessage(m.chat, {
      sticker: { url: brat },
      mimetype: 'video/webm',
      packname: global.packname,
      author: global.author
    }, { quoted: m });

  } catch (err) {
    console.error(err);
    m.reply('Gagal mengubah teks jadi sticker video. Coba lagi nanti.');
  }
};

handler.help = ['bratvid <teks>'];
handler.tags = ['sticker'];
handler.command = /^bratvid2|bratvideo$/i;

module.exports = handler;