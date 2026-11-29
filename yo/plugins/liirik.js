const axios = require("axios");

let handler = async (m, { conn, args }) => {
    if (!args.length) return m.reply("🚩 Masukkan judul lagu! Contoh: *lirik duka last child*");

    const query = args.join(" ");
    const apiUrl = `https://www.velyn.biz.id/api/search/lyric?q=${encodeURIComponent(query)}`;

    try {
        await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });

        let { data } = await axios.get(apiUrl);
        if (!data || !data.status || !data.data || !data.data.lyrics) throw new Error("Lirik tidak ditemukan!");

        let { title, artist, lyrics } = data.data;
        let caption = `🎵 *${title}* - *${artist}*\n\n${lyrics}`;

        await conn.sendMessage(m.chat, { text: caption }, { quoted: m });

        await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });

    } catch (err) {
        console.error(err);
        await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
        m.reply("🚩 Terjadi kesalahan saat mengambil lirik lagu. Coba lagi nanti.");
    }
};

handler.help = ["lirik"];
handler.tags = ["music"];
handler.command = /^lirik$/i;

module.exports = handler;