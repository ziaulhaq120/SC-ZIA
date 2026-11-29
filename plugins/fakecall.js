const axios = require('axios');
const uploadImage = require('../lib/uploadImage'); // I besar

const handler = async (m, { conn, text }) => {
  try {
    const q = m.quoted ? m.quoted : m;
    const mime = (q.msg || q).mimetype || '';

    if (!/image\/(jpe?g|png)/.test(mime)) {
      return m.reply('Balas gambar dengan caption *fakecall Nama|Durasi*\nContoh: fakecall Marsha|10:08');
    }

    if (!text || !text.includes('|')) {
      return m.reply('Format salah!\nGunakan: *fakecall Nama|Durasi*\nContoh: fakecall Marsha|10:08');
    }

    const [name, duration] = text.split('|').map(s => s.trim());

    await m.reply('Sedang memproses foto ke format fake call...');

    const img = await q.download();
    const uploadedUrl = await uploadImage(img);

    const api = `https://velyn.biz.id/api/maker/calling?name=${encodeURIComponent(name)}&duration=${encodeURIComponent(duration)}&avatar=${encodeURIComponent(uploadedUrl)}&apikey=velyn`;

    const response = await axios.get(api, { responseType: 'arraybuffer' });
    const buffer = Buffer.from(response.data);

    await conn.sendFile(m.chat, buffer, 'fakecall.jpg', `*Fake Call*\nNama: ${name}\nDurasi: ${duration}`, m);
  } catch (err) {
    console.error(err);
    m.reply('Gagal membuat foto fake call.');
  }
};

handler.help = ['fakecall <nama>|<durasi>'];
handler.tags = ['maker'];
handler.command = /^fakecall$/i;

module.exports = handler;