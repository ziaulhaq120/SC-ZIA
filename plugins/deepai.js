const axios = require("axios");

const handler = async (m, { conn, text, command }) => {
  if (!text) return m.reply(`Masukkan pertanyaan atau perintah untuk AI!\n\nContoh:\n.${command} siapa presiden indonesia?`);

  // Kirim reaksi otak
  await conn.sendMessage(m.chat, { react: { text: "🧠", key: m.key } });

  try {
    const { data } = await axios.get(`https://api.privatezia.biz.id/api/ai/deepai?query=${encodeURIComponent(text)}`);

    if (!data.status || !data.data) throw 'Gagal mendapatkan respon dari AI.';

    // Kirim jawaban AI
    await m.reply(`🤖 *DeepAI Response:*\n\n${data.data.trim()}`);

    // Reaksi sukses
    await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });

  } catch (e) {
    console.error(e);

    // Reaksi gagal
    await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });

    m.reply('❌ Terjadi kesalahan saat memproses permintaan.');
  }
};

handler.help = ['deepai <teks>'];
handler.tags = ['ai'];
handler.command = /^deepai$/i;
handler.limit = 5;

module.exports = handler;