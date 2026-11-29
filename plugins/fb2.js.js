const axios = require('axios');
const qs = require('qs');

let handler = async (m, { conn, args, text, usedPrefix, command }) => {
  if (!text) {
    return m.reply(`🚩 Contoh penggunaan:\n${usedPrefix + command} https://www.facebook.com/share/r/1C47yhMKvH/`);
  }

  try {
    await conn.sendMessage(m.chat, {
      react: { text: '⏳', key: m.key }
    });

    // POST request ke fdownloader.net
    const { data } = await axios.post(
      'https://fdownloader.net/api/userverify',
      qs.stringify({ url: text }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'Accept': '*/*',
          'X-Requested-With': 'XMLHttpRequest'
        }
      }
    );

    if (data?.success && data?.token) {
      await m.reply(`✅ *Token berhasil diambil!*\n\n🔐 Token:\n${data.token}`);
    } else {
      throw new Error('Gagal mengambil token dari fdownloader.net');
    }

  } catch (err) {
    console.error(err);
    m.reply('❌ Terjadi kesalahan saat mengambil token. Pastikan URL valid atau coba lagi nanti.');
  }
};

handler.help = ['fb2 <url_fb>'];
handler.command = /^fb2$/i;
handler.tags = ['downloader'];

module.exports = handler;