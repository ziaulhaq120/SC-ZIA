const axios = require('axios');

let handler = async (m, { conn }) => {
    try {
        await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });

        let res = await axios.get('https://api.vreden.my.id/api/galau', {
            responseType: 'arraybuffer'
        });

        if (res.status !== 200) throw new Error("🚩 Gagal mengambil video.");

        // Kirim video ke WhatsApp
        await conn.sendMessage(m.chat, {
            video: Buffer.from(res.data),
            caption: "🎵 Video Galau Spesial Buat Kamu"
        }, { quoted: m });

        await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
    } catch (e) {
        console.error(e);
        await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
        m.reply(`🚩 Terjadi kesalahan:\n\n${e.message}`);
    }
};

handler.help = ['galau'];
handler.tags = ['random'];
handler.command = /^galau$/i;

module.exports = handler;