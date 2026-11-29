const axios = require("axios");
const uploadImage = require("../lib/uploadImage");

let handler = async (m, { conn }) => {
    let q = m.quoted ? m.quoted : m;
    let mime = (q.msg || q).mimetype || "";

    if (!/image/.test(mime)) return m.reply("🚩 Balas gambar dengan caption *whatanime* untuk mencari anime!");

    await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });

    let imgBuffer = await q.download();
    let imgUrl = await uploadImage(imgBuffer); // Upload gambar ke server

    try {
        let apiUrl = `https://api.ryzendesu.vip/api/weebs/whatanime?url=${encodeURIComponent(imgUrl)}`;
        let { data } = await axios.get(apiUrl);

        if (!data || !data.judul || !data.videoURL) {
            throw new Error("Tidak ditemukan anime yang cocok!");
        }

        let caption = `✨ *Anime Finder* ✨\n\n🎬 *Judul:* ${data.judul}\n🎞️ *Episode:* ${data.episode}\n🎯 *Kemiripan:* ${data.similarity}%\n📹 *Cuplikan:* [Tonton di sini](${data.videoURL})`;

        await conn.sendMessage(m.chat, { 
            image: { url: data.videoIMG }, 
            caption: caption 
        }, { quoted: m });

        await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });

    } catch (err) {
        console.error(err);
        await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
        m.reply("🚩 Gagal menemukan anime. Coba lagi dengan gambar yang lebih jelas.");
    }
};

handler.help = ["whatanime"];
handler.tags = ["anime"];
handler.command = /^whatanime$/i;

module.exports = handler;