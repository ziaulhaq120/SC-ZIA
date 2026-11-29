const axios = require('axios');

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) return m.reply(`✏️ Contoh penggunaan:\n${usedPrefix + command} saya ingin belajar dengan giat`);

  try {
    const res = await axios({
      method: 'GET',
      url: `https://apii-kurumi.biz.id/api/nulis?text=${encodeURIComponent(text)}`,
      responseType: 'arraybuffer'
    });

    const buffer = Buffer.from(res.data);

    await conn.sendMessage(m.chat, {
      image: buffer,
      caption: `📝 Hasil tulisan tangan dari: "${text}"`
    }, { quoted: m });
    
  } catch (err) {
    console.error(err);
    m.reply('❌ Gagal membuat tulisan tangan.');
  }
};

handler.help = ['nulis <teks>'];
handler.tags = ['maker'];
handler.command = /^nulis$/i;
handler.register = true;

module.exports = handler;