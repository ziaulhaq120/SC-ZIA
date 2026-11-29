/* plugins uhd type cjs
  tqto kiuur dan rynn
   code  by ZIA ULHAQ
   *SUMBER*
https://whatsapp.com/channel/0029VbB2nGuDZ4LWVu9nlY1h
   ai yang buat bang jadi gak kaku tangan ku codingðŸ˜¹
  */


const axios = require('axios');
const uploadImage = require('../lib/uploadImage');

let handler = async (m, { conn }) => {
  let q = m.quoted ? m.quoted : m;
  let mime = (q.msg || q).mimetype || '';

  if (!/image\/(jpe?g|png|webp)/.test(mime)) {
    return m.reply('❌ Kirim atau balas gambar dengan perintah *uhd*');
  }

  await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });

  try {
    let media = await q.download();
    let url = await uploadImage(media);

    let { data } = await axios.get(`https://api.ziaul.my.id/api/generator/uhd?url=${encodeURIComponent(url)}`, {
      responseType: 'arraybuffer'
    });

    await conn.sendMessage(m.chat, {
      image: Buffer.from(data),
      caption: `✅ *Succes!*`
    }, { quoted: m });

  } catch (e) {
    console.error(e);
    m.reply('❌ Gagal memproses gambar.');
  }
};

handler.command = /^uhd$/i;
handler.help = ['uhd'];
handler.tags = ['tools'];
handler.limit = true;

module.exports = handler;