const axios = require('axios');

let handler = async (m, { text, conn, command }) => {
  if (!text) {
    return m.reply(`Contoh penggunaan:\n.${command} apa hukum pacaran?`);
  }

  await conn.sendMessage(m.chat, {
    react: { text: '📿', key: m.key }
  });

  try {
    const api = `https://api.privatezia.biz.id/api/ai/islamic-ai?query=${encodeURIComponent(text)}`;
    const { data } = await axios.get(api);

    if (!data.status || !data.result) throw 'Gagal mendapatkan jawaban dari AI Islam.';

    await conn.sendMessage(m.chat, {
      text: `📌 *Pertanyaan:*\n${text}\n\n📖 *Jawaban:*\n${data.result}`,
    }, { quoted: m });

    await conn.sendMessage(m.chat, {
      react: { text: '✅', key: m.key }
    });

  } catch (e) {
    console.error(e);
    await conn.sendMessage(m.chat, {
      react: { text: '❌', key: m.key }
    });
    m.reply('Terjadi kesalahan saat menghubungi Islamic AI.');
  }
};

handler.help = ['islamai <pertanyaan>'];
handler.tags = ['islam'];
handler.command = /^islamai$/i;
handler.register = true;

module.exports = handler;