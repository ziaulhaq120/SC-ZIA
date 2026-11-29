const axios = require('axios');

let handler = async (m, { conn, text, args, usedPrefix, command }) => {
  if (!text) return m.reply(`Contoh penggunaan:\n${usedPrefix + command} one piece`);

  try {
    let res = await axios.get(`https://fastrestapis.fasturl.cloud/otakudesu/search?query=${encodeURIComponent(text)}`);
    let hasil = res.data?.data;

    if (!hasil || hasil.length === 0) return m.reply('Anime tidak ditemukan!');

    let teks = '*Hasil Pencarian Anime:*\n\n';
    for (let i = 0; i < Math.min(hasil.length, 5); i++) {
      let anime = hasil[i];
      teks += `*${i + 1}. ${anime.title}*\n`;
      teks += `Status: ${anime.status}\n`;
      teks += `Genre: ${anime.genre_list.join(', ')}\n`;
      teks += `Link Detail: ${anime.link_detail}\n\n`;
    }

    await conn.sendMessage(m.chat, {
      image: { url: hasil[0].thumbnail },
      caption: teks
    }, { quoted: m });

  } catch (e) {
    console.error(e);
    m.reply('Terjadi kesalahan saat mengambil data.');
  }
};

handler.help = ['otakudesu <judul>'];
handler.tags = ['anime'];
handler.command = /^otakudesu$/i;

module.exports = handler;