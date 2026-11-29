const axios = require("axios");

let handler = async (m, { conn, args }) => {
  try {
    let text = args.join(" ");
    if (!text) return m.reply("Masukkan teks untuk digambarkan. Contoh:\n.openai kucing lucu");

    await conn.sendMessage(m.chat, { react: { text: '🧠', key: m.key } });

    let url = `https://api.betabotz.eu.org/api/search/openai-image?text=${encodeURIComponent(text)}&apikey=Btz-zia`;
    let { data } = await axios.get(url, { responseType: 'arraybuffer' });

    if (!data) throw 'Gagal menerima gambar dari API';

    await conn.sendMessage(m.chat, {
      image: Buffer.from(data),
      caption: `Hasil gambar untuk: *${text}*`
    }, { quoted: m });

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
  } catch (e) {
    console.error(e);
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
    m.reply("Gagal membuat gambar: " + (e.message || e));
  }
};

handler.help = ["openai <teks>"];
handler.tags = ["ai"];
handler.command = /^openai|aiimg|aimage$/i;

module.exports = handler;