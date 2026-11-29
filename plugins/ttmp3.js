const fetch = require('node-fetch');

let handler = async (m, { conn, args }) => {
    if (!args[0]) return m.reply('Masukkan link TikTok!\n\nContoh: *.ttmp3 https://vt.tiktok.com/ZS29uaYEv/*');

    try {
        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });

        let url = args[0];
        let apiUrl = `https://api.vreden.my.id/api/tikmusic?url=${encodeURIComponent(url)}`;
        let response = await fetch(apiUrl);
        let data = await response.json();

        console.log(data); // Debugging

        if (data.status === 200 && data.result.url) {
            let caption = `🎶 *Berhasil Mengunduh MP3 dari TikTok!*\n\n` +
                          `🔹 *Judul:* ${data.result.title}\n` +
                          `👤 *Author:* ${data.result.author}\n` +
                          `📀 *Album:* ${data.result.album || 'Unknown'}\n` +
                          `🔗 *Sumber:* ${url}\n\n` +
                          `💾 *Ukuran file mungkin tergantung pada kualitas audio yang tersedia.*`;

            await conn.sendMessage(m.chat, {
                audio: { url: data.result.url },
                mimetype: 'audio/mpeg',
                fileName: `${data.result.title}.mp3`,
                caption: caption
            }, { quoted: m });

            await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

        } else {
            m.reply('⚠️ Gagal mendapatkan audio dari TikTok. Coba lagi dengan link lain.');
        }
    } catch (e) {
        console.error('Error:', e);
        m.reply('⚠️ Terjadi kesalahan saat menghubungi server. Coba lagi nanti.');
    }
};

handler.help = ['ttmp3 <url>'];
handler.tags = ['downloader'];
handler.command = /^(ttmp3|tiktokmp3)$/i;

module.exports = handler;