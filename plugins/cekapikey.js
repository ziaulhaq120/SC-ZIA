const fetch = require('node-fetch');

let handler = async (m, { args }) => {
  try {
    if (!args[0]) return m.reply('❌ Masukkan API key, contoh: cekapikey Btz-zia');

    const apikey = args[0];
    // Jumlah IP log yang ingin ditampilkan, default 5
    const maxIP = args[1] ? parseInt(args[1]) : 5;

    if (isNaN(maxIP) || maxIP < 1) return m.reply('❌ Jumlah IP harus angka dan minimal 1.');

    const url = `https://api.betabotz.eu.org/api/checkkey?apikey=${apikey}`;
    const res = await fetch(url);
    if (!res.ok) return m.reply(`❌ Gagal mengakses API, status: ${res.status}`);

    const json = await res.json();

    if (json.status !== 200 || !json.result) {
      return m.reply('❌ Gagal mengambil data API-key. Pastikan API key benar.');
    }

    const r = json.result;
    let teks = `*───  C E K  A P I K E Y  ───*\n\n`;
    teks += `• *Username  :* ${r.username}\n`;
    teks += `• *Email     :* ${r.email}\n`;
    teks += `• *Nomor     :* ${r.nomor}\n`;
    teks += `• *Role      :* ${r.role}\n`;
    teks += `• *Limit     :* ${r.limit}\n`;
    teks += `• *Expired   :* ${r.expired}\n`;
    teks += `• *Today Hit :* ${r.todayHit}\n`;
    teks += `• *Total Hit :* ${r.totalHit}\n`;
    teks += `• *Admin     :* ${r.admin ? '✅' : '❌'}\n\n`;

    if (Array.isArray(r.dataIP) && r.dataIP.length > 0) {
      teks += `*IP log (${r.dataIP.length}):*\n`;
      r.dataIP.slice(0, maxIP).forEach((v, i) => {
        teks += ` ${i + 1}. ${v.ip} • ${v.accessType} • hit ${v.count}\n`;
      });
      if (r.dataIP.length > maxIP) teks += ` …dan ${r.dataIP.length - maxIP} IP lainnya`;
    } else {
      teks += `*IP log:* Tidak ada data IP.`;
    }

    m.reply(teks);
  } catch (e) {
    console.error(e);
    m.reply('❌ Error saat mengecek API-key.');
  }
};

handler.help = ['cekapikey <apikey> [jumlah_ip]'];
handler.tags = ['info'];
handler.command = /^cekapikey$/i;
handler.limit = false;

module.exports = handler;