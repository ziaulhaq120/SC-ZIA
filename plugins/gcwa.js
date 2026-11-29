const axios = require('axios');

let handler = async (m, { conn, text, command }) => {
  try {
    if (!text) throw `Contoh penggunaan:\n.${command} bot wa`;

    const res = await axios.get(`https://api.betabotz.eu.org/api/search/linkgroupwa?text1=${encodeURIComponent(text)}&apikey=Btz-zia`);
    const { status, result } = res.data;

    if (!status || !Array.isArray(result) || result.length === 0) {
      throw 'Grup tidak ditemukan!';
    }

    let teks = `*Hasil Pencarian Grup WhatsApp:*\n\n`;
    for (let i = 0; i < Math.min(10, result.length); i++) {
      let group = result[i];
      teks += `*${i + 1}. ${group.title}*\n`;
      teks += `📄 *Deskripsi:* ${group.desc || 'Tidak tersedia'}\n`;
      teks += `🔗 *Link:* ${group.link}\n\n`;
    }

    await conn.sendMessage(m.chat, { text: teks.trim() }, { quoted: m });
  } catch (e) {
    console.error(e);
    m.reply(typeof e === 'string' ? e : 'Terjadi kesalahan saat mencari grup.');
  }
};

handler.help = ['gcwa <query>'];
handler.tags = ['internet'];
handler.command = /^gcwa$/i;

module.exports = handler;