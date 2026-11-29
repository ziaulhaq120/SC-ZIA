const axios = require('axios');

let handler = async (m, { conn, command, args, usedPrefix }) => {
  if (command === 'fakemail') {
    try {
      const { data } = await axios.get('https://api.vreden.my.id/api/tools/fakemail/create');
      const res = data.result;

      let teks = `*FAKE MAIL*\n\n`;
      teks += `• *Email:* ${res.addresses[0].address}\n`;
      teks += `• *ID:* ${res.id}\n`;
      teks += `• *Expired:* ${res.expiresAt}\n\n`;
      teks += `Gunakan perintah:\n${usedPrefix}cekmail ${res.id} untuk melihat inbox.`;

      m.reply(teks);
    } catch (e) {
      console.log(e);
      m.reply('Gagal membuat email palsu. Silakan coba lagi nanti.');
    }
  }

  if (command === 'cekmail') {
    if (!args[0]) return m.reply(`Contoh penggunaan:\n${usedPrefix}cekmail <id>\n\nID didapat dari perintah *${usedPrefix}fakemail*`);

    try {
      const id = args[0];
      const { data } = await axios.get(`https://api.vreden.my.id/api/tools/fakemail/message?id=${id}`);
      const result = data.result;

      if (!result.mails || result.mails.length === 0) {
        return m.reply(`Inbox untuk ${result.addresses[0]?.address || '-'} masih kosong.`);
      }

      const mail = result.mails[0]; // ambil email terbaru

      let teks = `*INBOX*\n\n`;
      teks += `• *Untuk:* ${mail.toAddr || '-'}\n`;
      teks += `• *Dari:* ${mail.fromAddr || '-'}\n`;
      teks += `• *Subjek:* ${mail.headerSubject || '-'}\n`;
      teks += `• *Isi:*\n${mail.text ? mail.text.trim().slice(0, 500) : '(kosong)'}\n`;
      if (mail.downloadUrl) {
        teks += `\n• *Download:* ${mail.downloadUrl}`;
      }

      m.reply(teks);
    } catch (e) {
      console.log(e);
      m.reply('Gagal mengambil inbox. Pastikan ID valid dan coba lagi nanti.');
    }
  }
};

handler.help = ['fakemail', 'cekmail <id>'];
handler.tags = ['tools'];
handler.command = /^(fakemail|cekmail)$/i;
handler.register = true;
handler.premium = true;

module.exports = handler;