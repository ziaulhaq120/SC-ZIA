/* plugins uhd type cjs
  tqto kiuur dan rynn
   code  by ZIA ULHAQ
   *SUMBER*
https://whatsapp.com/channel/0029VbB2nGuDZ4LWVu9nlY1h
   ai yang buat bang jadi gak kaku tangan ku coding😁
  */

const axios = require('axios');
const FormData = require('form-data');

let handler = async (m, { conn }) => {
  let q = m.quoted ? m.quoted : m;
  let mime = (q.msg || q).mimetype || '';

  if (!/image\/(jpe?g|png|webp)/.test(mime)) {
    return m.reply('❌ Kirim atau balas gambar dengan perintah *uhd*');
  }

  await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });

  try {
    // 1. Dapatkan buffer gambar
    let media = await q.download();
    
    // 2. Upload ke API baru menggunakan FormData
    let form = new FormData();
    form.append('image', media, { filename: 'image.jpg' });
    
    let uploadResponse = await axios.post('https://api.ziaul.my.id/api/tools/upload-url', form, {
      headers: {
        ...form.getHeaders(),
        'accept': '*/*'
      }
    });
    
    // 3. Ambil URL hasil upload dari response
    let imageUrl = uploadResponse.data.url;
    if (!imageUrl) throw new Error('Gagal mendapatkan URL gambar');
    
    // 4. Proses ke endpoint UHD
    let { data } = await axios.get(`https://api.ziaul.my.id/api/generator/uhd?url=${encodeURIComponent(imageUrl)}`, {
      responseType: 'arraybuffer'
    });

    await conn.sendMessage(m.chat, {
      image: Buffer.from(data),
      caption: `✅ *Succes!*`
    }, { quoted: m });

  } catch (e) {
    console.error(e);
    m.reply('❌ Gagal memproses gambar: ' + (e.response?.data?.message || e.message));
  }
};

handler.command = /^uhd2$/i;
handler.help = ['uhd'];
handler.tags = ['tools'];
handler.limit = true;

module.exports = handler;