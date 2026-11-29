const axios = require('axios');
const FormData = require('form-data');
const { fromBuffer } = require('file-type');

const handler = async (m, { conn, args, usedPrefix, command }) => {
  const q = m.quoted ? m.quoted : m;
  const mime = (q.msg || q).mimetype || '';
  if (!mime.includes('image')) throw `Balas gambar dengan caption *${usedPrefix + command}*`;

  m.reply('⏳ Sedang memproses gambar...');

  try {
    // Ambil buffer gambar dari pesan yang dibalas
    const img = await q.download();
    const formUpload = new FormData();
    formUpload.append('reqtype', 'fileupload');
    formUpload.append('fileToUpload', img, 'image.jpg');

    // Upload ke Catbox
    const catbox = await axios.post('https://catbox.moe/user/api.php', formUpload, {
      headers: formUpload.getHeaders()
    });

    if (!catbox.data || !catbox.data.includes('https')) throw 'Gagal upload gambar ke Catbox';

    const imageUrl = catbox.data.trim();

    // Proses gambar ke API hijab
    const apiUrl = `https://api.ubed.my.id/maker/hijabkan?apikey=free1&url=${encodeURIComponent(imageUrl)}`;
    const result = await axios.get(apiUrl, { responseType: 'arraybuffer' });

    const filetype = await fromBuffer(result.data);
    const filename = `hijab.${filetype.ext}`;

    await conn.sendFile(m.chat, result.data, filename, 'Berhasil meng-hijabkan!', m);
  } catch (e) {
    console.error(e);
    m.reply('Gagal memproses gambar. Pastikan gambar valid dan coba lagi.');
  }
};

handler.help = ['hijab'];
handler.tags = ['maker'];
handler.command = /^hijab$/i;

module.exports = handler;