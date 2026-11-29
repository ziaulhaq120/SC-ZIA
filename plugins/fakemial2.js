const axios = require('axios');

let handler = async (m, { conn }) => {
  const email = 'domanick.hazem@fsitip.com';
  const cookies = [
    'ue9pu7ffbeuprfjbcd06v5avcf=',
    'email=domanick.hazem@fsitip.com',
    'GA1.1.1873927470.1753211804',
    'GS2.1.s1753211804$o1$g1$t1753212383$j33$l0$h1725234137'
  ].join('; ');

  try {
    const res = await axios.get('https://www.fakemail.net/index/refresh', {
      headers: {
        'Accept': 'application/json, text/javascript, */*; q=0.01',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        'Cookie': cookies,
        'X-Requested-With': 'XMLHttpRequest'
      }
    });

    const emails = res.data;
    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return m.reply(`📭 Tidak ada email masuk untuk *${email}*`);
    }

    let text = `📬 *INBOX: ${email}*\n📨 *Jumlah:* ${emails.length} email\n`;
    for (let i = 0; i < emails.length; i++) {
      const email = emails[i];
      text += `\n*#${i + 1}*\n` +
              `👤 *Dari*   : ${email.od}\n` +
              `📌 *Subjek* : ${email.predmet}\n` +
              `🕐 *Waktu*  : ${email.kdy}\n` +
              `🆔 *ID*     : ${email.id}\n`;
    }

    m.reply(text);
  } catch (err) {
    console.error('❌ Gagal ambil inbox:', err.message);
    m.reply('❌ Gagal ambil inbox dari fakemail.net.\nKemungkinan cookie kadaluarsa.');
  }
};

handler.help = ['fakemail2'];
handler.tags = ['internet'];
handler.command = /^fakemail2$/i;

module.exports = handler;