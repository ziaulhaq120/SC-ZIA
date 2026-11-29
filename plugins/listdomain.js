const axios = require('axios');

let handler = async (m, { conn }) => {
  try {
    const zoneId = 'f382394f3174e0f1524e8e51301a3ba1';
    const apiToken = 'T2nRJU1wiBgvCkPdaETXCdWHvz4d-KnfJruSSX32';

    const { data } = await axios.get(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records`, {
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (!data.success) throw 'Gagal mengambil data domain.';

    const records = data.result;
    if (!records.length) return m.reply('❌ Tidak ada record ditemukan.');

    let teks = `🌐 *List Domain (ziaul.my.id)*\n\n`;
    records.forEach((r, i) => {
      teks += `${i + 1}. *${r.name}* (${r.type})\n🔁 TTL: ${r.ttl}\n📌 Content: ${r.content}\n\n`;
    });

    m.reply(teks.trim());
  } catch (err) {
    console.error(err);
    m.reply('❌ Gagal mengambil list domain.');
  }
};

handler.command = /^listdomain$/i;
handler.help = ['listdomain'];
handler.tags = ['tools'];
handler.owner = true;

module.exports = handler;