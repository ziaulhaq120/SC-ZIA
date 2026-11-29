const axios = require('axios');

let handler = async (m, { conn, text }) => {
    if (!text) return m.reply('Silakan masukkan query pencarian!');

    try {
        // React untuk menunjukkan proses sedang berlangsung
        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });

        let { data } = await axios.get(`https://ap1.siputzx.my.id/api/apk/playstore?query=${encodeURIComponent(text)}`);

        if (!data.status || !data.data || data.data.length === 0) {
            return m.reply('Tidak ada hasil ditemukan.');
        }

        let results = data.data.map((app, index) => {
            return `🛒 *Nama:* ${app.nama}
💡 *Developer:* ${app.developer}
⭐ *Rating:* ${app.rate}
🔗 *Link:* ${app.link}
🎵 *Link Developer:* ${app.link_dev}
📷 *Gambar:* ${app.img}`;
        });

        let response = results.join('\n\n');

        await conn.sendMessage(m.chat, { text: response }, { quoted: m });

        // React untuk menunjukkan proses selesai
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

    } catch (e) {
        console.error(e);
        m.reply('Terjadi kesalahan saat mengambil data dari Play Store.');
    }
};

handler.help = ['playstore <query>', 'apk <query>'];
handler.tags = ['downloader', 'tools'];
handler.command = /^(playstore|apk)$/i;

module.exports = handler;