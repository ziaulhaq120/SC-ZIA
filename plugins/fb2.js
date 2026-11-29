const axios = require('axios');
const qs = require('qs');

let handler = async (m, { conn, args, text, command, usedPrefix }) => {
  if (!text) return m.reply(`🚩 Contoh penggunaan:\n${usedPrefix + command} https://www.facebook.com/...`);

  try {
    await conn.sendMessage(m.chat, {
      react: { text: '⏳', key: m.key }
    });

    // Step 1: Dapatkan token verifikasi
    const verify = await axios.post(
      'https://fdownloader.net/api/userverify',
      qs.stringify({ url: text }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'X-Requested-With': 'XMLHttpRequest'
        }
      }
    );

    if (!verify.data.success || !verify.data.token)
      return m.reply('❌ Gagal verifikasi. Pastikan URL valid.');

    const token = verify.data.token;
    const tokenParts = token.split('.');
    const k_token = tokenParts.length > 2 ? tokenParts[2] : '';

    // Step 2: Kirim permintaan pengambilan link video
    const result = await axios.post(
      'https://v3.fdownloader.net/api/ajaxSearch',
      qs.stringify({
        q: text,
        k_token,
        cftoken: token,
        lang: 'id',
        web: 'fdownloader.net',
        v: 'v2',
        k_exp: Math.floor(Date.now() / 1000) + 3600
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'X-Requested-With': 'XMLHttpRequest'
        }
      }
    );

    const html = result.data?.data;
    const match = html?.match(/href="(https:\/\/[^"]+snapcdn\.app\/download[^"]+)"/);

    if (!match || !match[1]) {
      return m.reply('❌ Gagal mengambil link video. Coba gunakan URL lain.');
    }

    let downloadUrl = match[1];

    await conn.sendMessage(m.chat, {
      video: { url: downloadUrl },
      caption: `✅ Berhasil mengunduh dari Facebook\n\n🔗 URL: ${text}`
    }, { quoted: m });

    await conn.sendMessage(m.chat, {
      react: { text: '✅', key: m.key }
    });

  } catch (e) {
    console.error(e);
    await conn.sendMessage(m.chat, {
      react: { text: '❌', key: m.key }
    });
    m.reply('❌ Gagal mengunduh video Facebook. Pastikan URL valid atau coba lagi nanti.');
  }
};

handler.help = ['fb2'];
handler.command = /^fb2$/i;
handler.tags = ['downloader'];

module.exports = handler;