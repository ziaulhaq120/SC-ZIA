const axios = require("axios");

let handler = async (m, { conn }) => {
  try {
    const { data } = await axios.get("https://apiziaul.vercel.app/api/info/gempa");
    const g = data.result;

    if (!g) throw 'Data gempa tidak ditemukan.';

    let teks = `📢 *Informasi Gempa Terkini*\n\n` +
      `📆 *Waktu:* ${g.waktu}\n` +
      `📍 *Lokasi:* ${g.wilayah}\n` +
      `📊 *Magnitude:* ${g.magnitude}\n` +
      `📏 *Kedalaman:* ${g.kedalaman}\n` +
      `🧭 *Koordinat:* ${g.koordinat.lintang}, ${g.koordinat.bujur}\n` +
      `💢 *Dirasakan:* ${g.dirasakan}\n` +
      `🌊 *Potensi Tsunami:* ${g.potensi_tsunami}\n\n` +
      `© BMKG via zia-MD`;

    await conn.sendMessage(m.chat, {
      image: { url: g.shakemap },
      caption: teks
    }, { quoted: m });

  } catch (e) {
    console.error(e);
    m.reply('❌ Gagal mengambil data gempa terkini.');
  }
};

handler.command = /^gempa$/i;
handler.help = ['gempa'];
handler.tags = ['info'];
handler.limit = 3;

module.exports = handler;