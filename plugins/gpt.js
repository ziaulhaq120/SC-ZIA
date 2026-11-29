const axios = require("axios");

let handler = async (m, { conn, text }) => {
  if (!text) return m.reply("Masukkan pertanyaanmu!");

  try {
    // Menambahkan reaction ke pesan
    await conn.sendMessage(m.chat, { react: { text: "🤖", key: m.key } });

    // Menyiapkan URL untuk API GPT-4o Mini
    let apiUrl = `https://fastrestapis.fasturl.cloud/aillm/gpt-4o-mini?ask=${encodeURIComponent(text)}`;
    let { data } = await axios.get(apiUrl);

    // Memeriksa apakah API memberikan respon yang valid
    if (data.status !== 200 || !data.result) {
      return m.reply("Gagal mendapatkan respon dari GPT-4o Mini. Coba lagi nanti.");
    }

    // Menyiapkan caption untuk respon dari GPT-4o Mini
    let caption = `*GPT-4o Mini Reply:*\n\n${data.result}`;

    // Menggunakan URL thumbnail yang Anda berikan
    let thumbnail = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSUgq45nsxxSRPEUMhX3Bgzctxv7VT-ieYmdw&usqp=CAU";

    // Mengirim pesan dengan respon dari GPT-4o Mini beserta thumbnail
    await conn.sendMessage(m.chat, {
      text: caption,
      contextInfo: {
        externalAdReply: {
          title: "GPT-4o Mini Assistant",
          body: "Klik untuk info lebih lanjut",
          thumbnailUrl: thumbnail,
          sourceUrl: "https://chat.openai.com",
          mediaType: 1,
          renderLargerThumbnail: true
        }
      }
    });

  } catch (err) {
    console.error(err);
    m.reply("Terjadi kesalahan saat mencoba menghubungi GPT-4o Mini. Silakan coba lagi nanti.");
  }
};

handler.help = ["gpt"];
handler.tags = ["ai"];
handler.command = /^gpt$/i;

module.exports = handler;