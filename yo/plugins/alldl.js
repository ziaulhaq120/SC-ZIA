const axios = require('axios');

let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) throw `Masukkan URL dari YouTube, Facebook, TikTok, dll\n\n*Contoh:* ${usedPrefix + command} https://youtube.com/watch?v=Ez0qU1qv9Lg`;

    try {
        m.reply('_⏳ Sedang diproses, mohon tunggu..._');
        let old = new Date();

        const response = await axios.get(`https://api.privatezia.biz.id/api/downloader/alldownload?url=${encodeURIComponent(text)}`);
        const result = response.data?.result;

        if (!result || (!result.video && (!result.images || result.images.length === 0)))
            throw '❌ Tidak ada media yang tersedia untuk diunduh.';

        let urls = [];

        // Tambahkan video utama (jika ada)
        if (result.video?.url) {
            urls.push({
                url: result.video.url,
                quality: result.video.quality,
                type: result.video.type
            });
        }

        // Tambahkan image/video lainnya (jika ada)
        if (Array.isArray(result.images)) {
            for (let item of result.images) {
                if (item.url) {
                    urls.push({
                        url: item.url,
                        quality: item.quality,
                        type: item.type
                    });
                }
            }
        }

        let caption = `乂 *A L L  -  D O W N L O A D*\n\n`;
        caption += `◦ *📌 Judul* : ${result.title || '-'}\n`;
        caption += `◦ *🧩 Source* : ${result.source || 'Unknown'}\n`;
        caption += `◦ *📦 Jumlah File* : ${urls.length}\n`;
        caption += `◦ *⚡ Speed* : ${new Date() - old} ms\n\n`;

        for (let i = 0; i < urls.length; i++) {
            await conn.sendFile(m.chat, urls[i].url, null, `${caption}◦ *Quality:* ${urls[i].quality || '-'}\n◦ *Type:* ${urls[i].type || '-'}`, m);
        }

    } catch (e) {
        console.log('[ALLDL ERROR]', e);
        throw '❌ Terjadi kesalahan saat mencoba mengunduh media.';
    }
};

handler.help = handler.command = ['alldl', 'aiodl', 'dl'];
handler.tags = ['downloader'];
handler.limit = true;
handler.group = false;
handler.premium = false;
handler.owner = false;
handler.admin = false;
handler.botAdmin = false;
handler.private = false;

module.exports = handler;