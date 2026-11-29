const axios = require('axios');
const yts = require('yt-search');

let handler = async (m, { conn, args }) => {
    if (!args.length) return m.reply('🔍 Masukkan kata kunci pencarian!\nContoh: `.yts Alan Walker`');

    let query = args.join(' ');
    try {
        await conn.sendMessage(m.chat, { react: { text: '🚀', key: m.key } }); // React saat mulai pencarian
        
        let results = await yts(query);
        let videos = results.videos.slice(0, 5); // Ambil 5 hasil teratas

        if (!videos.length) {
            await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
            return m.reply('❌ Tidak ditemukan hasil untuk pencarian.');
        }

        let message = `🎬 *Hasil Pencarian YouTube:*\n\n`;
        for (let video of videos) {
            message += `📌 *Judul:* ${video.title}\n`;
            message += `⏳ *Durasi:* ${video.timestamp}\n`;
            message += `👀 *Views:* ${video.views}\n`;
            message += `📆 *Upload:* ${video.ago}\n`;
            message += `🔗 *Link:* ${video.url}\n\n`;
        }

        await conn.sendMessage(m.chat, { text: message });
        await conn.sendMessage(m.chat, { react: { text: '🔥', key: m.key } }); // React saat selesai pencarian

    } catch (err) {
        console.error(err);
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
        m.reply('⚠️ Terjadi kesalahan saat mengambil data dari YouTube.');
    }
};

handler.help = ['yts <query>'];
handler.tags = ['internet'];
handler.command = /^yts$/i;
handler.limit = 5;
handler.register = true;

module.exports = handler;