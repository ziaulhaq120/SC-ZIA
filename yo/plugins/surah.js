const fetch = require('node-fetch');

let surahList = [
    "Al-Fatihah", "Al-Baqarah", "Ali 'Imran", "An-Nisa'", "Al-Ma'idah", "Al-An'am", "Al-A'raf", "Al-Anfal", "At-Taubah", "Yunus",
    "Hud", "Yusuf", "Ar-Ra'd", "Ibrahim", "Al-Hijr", "An-Nahl", "Al-Isra'", "Al-Kahf", "Maryam", "Taha",
    "Al-Anbiya'", "Al-Hajj", "Al-Mu’minun", "An-Nur", "Al-Furqan", "Asy-Syu'ara'", "An-Naml", "Al-Qasas", "Al-'Ankabut", "Ar-Rum",
    "Luqman", "As-Sajdah", "Al-Ahzab", "Saba'", "Fatir", "Yasin", "As-Saffat", "Sad", "Az-Zumar", "Ghafir",
    "Fussilat", "Asy-Syura", "Az-Zukhruf", "Ad-Dukhan", "Al-Jasiyah", "Al-Ahqaf", "Muhammad", "Al-Fath", "Al-Hujurat", "Qaf",
    "Az-Zariyat", "At-Tur", "An-Najm", "Al-Qamar", "Ar-Rahman", "Al-Waqi'ah", "Al-Hadid", "Al-Mujadilah", "Al-Hasyr", "Al-Mumtahanah",
    "As-Saff", "Al-Jumu'ah", "Al-Munafiqun", "At-Taghabun", "At-Talaq", "At-Tahrim", "Al-Mulk", "Al-Qalam", "Al-Haqqah", "Al-Ma'arij",
    "Nuh", "Al-Jinn", "Al-Muzzammil", "Al-Muddassir", "Al-Qiyamah", "Al-Insan", "Al-Mursalat", "An-Naba'", "An-Nazi'at", "'Abasa",
    "At-Takwir", "Al-Infitar", "Al-Mutaffifin", "Al-Insyiqaq", "Al-Buruj", "At-Tariq", "Al-A'la", "Al-Gasyiyah", "Al-Fajr", "Al-Balad",
    "Asy-Syams", "Al-Lail", "Ad-Duha", "Asy-Syarh", "At-Tin", "Al-'Alaq", "Al-Qadr", "Al-Bayyinah", "Az-Zalzalah", "Al-'Adiyat",
    "Al-Qari'ah", "At-Takatsur", "Al-Asr", "Al-Humazah", "Al-Fil", "Quraisy", "Al-Ma'un", "Al-Kautsar", "Al-Kafirun", "An-Nasr",
    "Al-Masad", "Al-Ikhlas", "Al-Falaq", "An-Nas"
];

let handler = async (m, { conn, args, command }) => {
    if (command === 'listsurah') {
        let list = surahList.map((name, index) => `• ${index + 1}. ${name}`).join('\n');
        return m.reply(`📖 *Daftar Surah dalam Al-Qur'an:*\n\n${list}`);
    }

    if (!args[0]) return m.reply('Masukkan nomor surah atau gunakan "all" untuk semua surah!\n\nContoh: *.surah 1* atau *.surah all*');

    try {
        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });

        let surahs = args[0].toLowerCase() === 'all' ? Array.from({ length: 114 }, (_, i) => i + 1) : [parseInt(args[0])];

        let daftarSurah = surahs.map(nomor => `✅ • ${nomor}. ${surahList[nomor - 1]}`).join('\n');
        await m.reply(`📖 Surah yang akan dikirim:\n\n${daftarSurah}`);

        for (let nomor of surahs) {
            let apiUrl = `https://api.vreden.my.id/api/islami/quranaudio?nomor=${nomor}`;
            let response = await fetch(apiUrl);
            let data = await response.json();

            if (data.status === 200 && data.result.audio) {
                await conn.sendMessage(m.chat, {
                    audio: { url: data.result.audio },
                    mimetype: 'audio/mpeg',
                    fileName: `Surah_${data.result.asma.id.short}.mp3`
                }, { quoted: m });
            } else {
                m.reply(`⚠️ Gagal mendapatkan audio surah nomor ${nomor}.`);
            }
        }

        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

    } catch (e) {
        console.error('Error:', e);
        m.reply('⚠️ Terjadi kesalahan saat menghubungi server. Coba lagi nanti.');
    }
};

handler.help = ['surah <nomor/all>', 'listsurah'];
handler.tags = ['islami'];
handler.command = /^(surah|quranaudio|listsurah)$/i;

module.exports = handler;