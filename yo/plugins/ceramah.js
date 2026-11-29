const axios = require('axios');

let handler = async (m, { conn }) => {
    try {
        // kasih reaksi tunggu
        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });

        // ambil data ceramah dari GitHub (URL sudah fix)
        const { data } = await axios.get('https://raw.githubusercontent.com/siputzx/Databasee/main/ceramah/abdulsomadmp3.json');

        if (!Array.isArray(data) || data.length === 0) throw new Error('Data ceramah kosong.');

        // ambil ceramah random
        const ceramah = data[Math.floor(Math.random() * data.length)];

        // encode URL supaya spasi/karakter khusus tidak bikin error
        const safeUrl = encodeURI(ceramah.url);

        // ambil audio buffer
        const audioRes = await axios.get(safeUrl, { responseType: 'arraybuffer' });
        const buffer = Buffer.from(audioRes.data);

        // kirim audio
        await conn.sendMessage(m.chat, {
            audio: buffer,
            mimetype: 'audio/mpeg',
            ptt: false,
            fileName: `${ceramah.title}.mp3`,
            contextInfo: {
                externalAdReply: {
                    title: ceramah.title,
                    body: '🎧 Ceramah Ustadz Abdul Somad',
                    thumbnailUrl: 'https://telegra.ph/file/f1efc65bce2a4e5bba9db.jpg',
                    sourceUrl: ceramah.url
                }
            }
        }, { quoted: m });

        // kirim caption hasil
        await conn.reply(m.chat, '🎙️ *ɪɴɪ ʜᴀsɪʟɴʏᴀ ᴋᴀᴋ*', m);

        // reaksi sukses
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

    } catch (err) {
        console.error(err);
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
        await conn.reply(m.chat, `❌ Gagal mengambil ceramah:\n${err.message}`, m);
    }
};

handler.help = ['ceramah'];
handler.tags = ['islami'];
handler.command = /^ceramah$/i;

module.exports = handler;