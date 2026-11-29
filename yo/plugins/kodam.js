const fetch = require("node-fetch");

let handler = async (m, { text, usedPrefix, command }) => {
    if (!text) throw `Gunakan dengan format: ${usedPrefix + command} <nama orang>\n\nContoh: ${usedPrefix + command} Budi`;

    try {
        let res = await fetch(`https://api.autoresbot.com/api/game/kodam?query=${encodeURIComponent(text)}`);
        let json = await res.json();

        if (!json.status || !json.data) throw "Kodam tidak ditemukan atau terjadi kesalahan.";

        let pesan = `🔮 *Cek Kodam*\n\n👤 *Nama:* ${text}\n🧿 *Kodam:* ${json.data}`;
        m.reply(pesan);
    } catch (e) {
        console.error(e);
        m.reply(`🚩 Terjadi kesalahan:\n\n${e.message}`);
    }
};

handler.help = ["kodam"];
handler.tags = ["game"];
handler.command = /^kodam$/i;

module.exports = handler;