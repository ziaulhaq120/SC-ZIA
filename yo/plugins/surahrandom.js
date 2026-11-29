const fetch = require('node-fetch');

let handler = async (m, { conn }) => {
    try {
        const apiKey = 'd1807a055f36976d73653a30'; // API key
        let res = await fetch(`https://api.autoresbot.com/api/surah/random?apikey=${apiKey}`);
        if (!res.ok) throw 'Gagal mengambil data surah.';

        let json = await res.json();
        if (!json.status || !json.data.length) throw 'Surah tidak ditemukan.';

        let surah = json.data[0];
        let caption = `📖 *Surah Random*\n\n` +
                      `📌 *Nama:* ${surah.name} (${surah.arabic_translation})\n` +
                      `🔢 *Jumlah Ayat:* ${surah.number_of_verses}\n` +
                      `📜 *Nomor Surah:* ${surah.surah_number}\n` +
                      `🕌 *Diturunkan di:* ${surah.revealed_in}\n\n` +
                      `🎧 *Audio:*`;

        await conn.sendMessage(m.chat, { text: caption }, { quoted: m });
        await conn.sendMessage(m.chat, { audio: { url: surah.audio_link }, mimetype: 'audio/mpeg' }, { quoted: m });

    } catch (err) {
        m.reply(`Terjadi kesalahan: ${err}`);
    }
};

handler.help = ['surahrandom'];
handler.tags = ['quran'];
handler.command = /^surahrandom$/i;

module.exports = handler;