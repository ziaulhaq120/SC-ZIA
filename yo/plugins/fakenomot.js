const axios = require('axios');

let handler = async (m, { text }) => {
  if (!text) {
    return m.reply(`
*TOOLS COMMANDS*
• .fakenomor list
• .fakenomor negara|brazil
• .fakenomor pesan|(masukin nomor yang ingin di cek)
`.trim());
  }

  let [fitur, parameter] = text.split('|').map(v => v.trim());

  switch (fitur.toLowerCase()) {
    case 'list':
      try {
        let res = await axios.get('https://api.vreden.my.id/api/tools/fakenumber/country');
        let list = res.data.result.map(v => `• ${v.title} (${v.id})`).join('\n');
        return m.reply(`*FAKE NOMOR NEGARA*\n\n${list}`);
      } catch (e) {
        return m.reply('Gagal mengambil data negara.');
      }

    case 'negara':
      if (!parameter) return m.reply('Contoh: .fakenomor negara|brazil');
      try {
        let res = await axios.get(`https://api.vreden.my.id/api/tools/fakenumber/listnumber?id=${parameter}`);
        let list = res.data.result.map(v => `• ${v.number} (${v.country})`).join('\n');
        return m.reply(`*DAFTAR NOMOR DARI ${parameter.toUpperCase()}*\n\n${list}`);
      } catch (e) {
        return m.reply('Gagal mengambil daftar nomor. Pastikan nama negara benar.');
      }

    case 'pesan':
      if (!parameter) return m.reply('Contoh: .fakenomor pesan|+559551583801');
      try {
        let res = await axios.get(`https://api.vreden.my.id/api/tools/fakenumber/message?nomor=${encodeURIComponent(parameter)}`);
        let pesan = res.data.result.map(v => `📩 *From:* ${v.from}\n🕐 *Waktu:* ${v.time_wib}\n📨 *Pesan:* ${v.content}`).join('\n\n');
        return m.reply(`*INBOX UNTUK ${parameter}*\n\n${pesan}`);
      } catch (e) {
        return m.reply('Nomor tidak ditemukan atau tidak ada pesan masuk.');
      }

    default:
      return m.reply('Fitur tidak ditemukan. Gunakan: list, negara|x, atau pesan|nomor');
  }
};

handler.help = ['fakenomor'];
handler.tags = ['tools'];
handler.command = /^fakenomor$/i;

module.exports = handler;