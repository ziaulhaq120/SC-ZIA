const axios = require('axios');

let handler = async (m, { conn, args, text, usedPrefix, command }) => {
    try {
        if (!text) throw 'Masukkan kata kunci pencarian!';
        
        await m.reply('⏳ Tunggu sebentar...');

        let { title, no_watermark } = await tiktoks(text);

        await conn.sendMessage(m.chat, {
            video: { url: no_watermark },
            caption: `*${title}*`
        }, { quoted: m });

    } catch (e) {
        console.error(e);
        throw e;
    }
};

handler.help = ['ttiktoksearch'];
handler.tags = ['downloader'];
handler.command = /^(ttsearch|tiktoksearch)$/i;
handler.limit = true;
handler.register = true;

module.exports = handler;

async function tiktoks(query) {
    return new Promise(async (resolve, reject) => {
        try {
            const response = await axios({
                method: 'POST',
                url: 'https://tikwm.com/api/feed/search',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                    'Cookie': 'current_language=en',
                    'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Mobile Safari/537.36'
                },
                data: {
                    keywords: query,
                    count: 10,
                    cursor: 0,
                    HD: 1
                }
            });
            const videos = response.data.data.videos;
            if (!videos || videos.length === 0) return reject("Tidak ada video ditemukan.");

            const gywee = Math.floor(Math.random() * videos.length);
            const videorndm = videos[gywee];

            const result = {
                title: videorndm.title,
                cover: videorndm.cover,
                origin_cover: videorndm.origin_cover,
                no_watermark: videorndm.play,
                watermark: videorndm.wmplay,
                music: videorndm.music
            };
            resolve(result);
        } catch (error) {
            reject(error);
        }
    });
}