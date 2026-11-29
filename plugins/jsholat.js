const axios = require('axios');

const handler = async (m, { text, args }) => {
  if (!text) return m.reply('⚠️ Contoh penggunaan: *.jsholat nama_kota*\n\nContoh: *.jsholat Bireuen*');

  try {
    const { data } = await axios.get(`https://www.laurine.site/api/search/jadwalsholat?query=${encodeURIComponent(text)}`);
    if (!data.status) throw 'Kota/kabupaten tidak ditemukan';

    const info = data.data;
    const today = info.today;

    const teks = `📿 *Jadwal Sholat Hari Ini*\n📍 Kota: *${info.city}*\n📆 Tanggal: *${today.tanggal} ${info.month}*\n🕌 Zona Waktu: *GMT +7*\n
🕰️ *Imsyak:* ${today.imsyak}
🕰️ *Shubuh:* ${today.shubuh}
🕰️ *Terbit:* ${today.terbit}
🕰️ *Dhuha:* ${today.dhuha}
🕰️ *Dzuhur:* ${today.dzuhur}
🕰️ *Ashar:* ${today.ashr}
🕰️ *Maghrib:* ${today.maghrib}
🕰️ *Isya:* ${today.isya}

📌 Sumber: @laurine.site`;

    await m.reply(teks);
  } catch (err) {
    console.error(err);
    m.reply('❌ Gagal mengambil data. Pastikan nama kota benar. Contoh: *.jsholat Bireuen*');
  }
};

handler.help = ['jsholat <nama_kota>'];
handler.tags = ['islam'];
handler.command = /^jsholat$/i;

module.exports = handler;