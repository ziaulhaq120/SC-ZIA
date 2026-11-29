const axios = require('axios');

let handler = async (m, { conn }) => {
  try {
    const zoneId = '2283f7c4047f935a0a6f09b5f994491a';
    const apiToken = 'l0-2SImJohs4BOPGDa6YHzOnJAvWY88th09KXmQ5';

    const { data } = await axios.get(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records`, {
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (!data.success) throw 'Gagal mengambil data domain.';

    const records = data.result;
    if (!records.length) return m.reply('❌ Tidak ada record ditemukan.');

    let teks = `🌐 *List Domain (ziaul.web.id)*\n\n`;
    records.forEach((r, i) => {
      teks += `${i + 1}. *${r.name}* (${r.type})\n🔁 TTL: ${r.ttl}\n📌 Content: ${r.content}\n\n`;
    });

    m.reply(teks.trim());
  } catch (err) {
    console.error(err);
    m.reply('❌ Gagal mengambil list domain.');
  }
};

handler.command = /^listdomain3$/i;
handler.help = ['listdomain'];
handler.tags = ['tools'];
handler.owner = true;

module.exports = handler;