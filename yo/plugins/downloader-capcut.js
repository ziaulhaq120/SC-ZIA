const axios = require('axios');

let handler = async (m, { conn, text }) => {
  if (!text) return m.reply(`Masukkan link CapCut!\n\nContoh:\n.capcut https://www.capcut.com/tv2/ZSUw1wSbN/`);

  try {
    m.reply('⏳ Sedang mengambil data...');

    let url = `https://api.nekolabs.my.id/downloader/capcut?url=${encodeURIComponent(text)}`;
    let { data } = await axios.get(url);

    if (!data.success) throw 'Gagal mengambil data!';

    let result = data.result;
    let caption = `*🎬 CapCut Template*\n\n` +
                  `*Judul*: ${result.title}\n` +
                  `*Author*: ${result.author.name}\n\n` +
                  `📥 *Video sedang dikirim...*`;

    await conn.sendMessage(m.chat, { text: caption }, { quoted: m });

    // Kirim video buffer
    await conn.sendMessage(m.chat, {
      video: { url: result.videoUrl },
      caption: `✅ *Berhasil!*`
    }, { quoted: m });

  } catch (e) {
    console.log(e);
    m.reply('❌ Terjadi kesalahan ambil data.');
  }
};

handler.help = ['capcut <url>'];
handler.tags = ['downloader'];
handler.command = /^capcut$/i;

module.exports = handler;