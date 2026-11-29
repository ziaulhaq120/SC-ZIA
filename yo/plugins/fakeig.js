const axios = require('axios');
const FormData = require('form-data');

let handler = async (m, { conn, text, command }) => {
  let q = m.quoted ? m.quoted : m;
  let mime = (q.msg || q).mimetype || '';

  if (!/image\/(jpe?g|png)/.test(mime)) {
    return m.reply(`📸 Kirim atau reply gambar lalu ketik:\n.${command} Zia|caption kamu`);
  }

  let [bg, caption] = (text || '').split('|').map(v => v.trim());
  if (!bg || !caption) {
    return m.reply(`❗ Format salah!\nContoh:\n.${command} Zia|caption kamu`);
  }

  try {
    const media = await q.download();

    // Upload ke Catbox pakai form-data
    const form = new FormData();
    form.append('reqtype', 'fileupload');
    form.append('fileToUpload', media, 'image.jpg');

    const catboxRes = await axios.post('https://catbox.moe/user/api.php', form, {
      headers: form.getHeaders()
    });

    const imageUrl = catboxRes.data;
    if (!imageUrl.startsWith('https://')) throw 'Upload ke Catbox gagal';

    const api = `https://api.privatezia.biz.id/api/generator/fakeig?bg=${encodeURIComponent(bg)}&caption=${encodeURIComponent(caption)}&ppurl=${encodeURIComponent(imageUrl)}`;
    const { data } = await axios.get(api);

    if (!data.status) throw 'Gagal mengambil hasil dari API.';

    await conn.sendMessage(m.chat, {
      image: { url: data.data },
      caption: '✅ Fake IG berhasil dibuat!',
    }, { quoted: m });

  } catch (err) {
    console.error(err);
    m.reply('❌ Terjadi kesalahan saat memproses gambar.');
  }
};

handler.help = ['fakeig <bg>|<caption>'];
handler.tags = ['tools'];
handler.command = /^fakeig$/i;
handler.register = true;

module.exports = handler;