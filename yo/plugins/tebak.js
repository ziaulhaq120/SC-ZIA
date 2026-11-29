const fetch = require('node-fetch');

var handler = async (m, { conn }) => {
    try {
        let res = await fetch("https://ap1.siputzx.my.id/api/games/tebakheroml");
        let json = await res.json();

        if (!json.status || !json.data || !json.data.audio) {
            throw "⚠️ Error: Gagal mendapatkan suara hero!";
        }

        let audioRes = await fetch(json.data.audio);
        let audioBuffer = await audioRes.buffer();

        await conn.sendMessage(m.chat, { 
            audio: audioBuffer, 
            mimetype: 'audio/ogg', 
            ptt: true 
        }, { quoted: m });

        conn.reply(m.chat, "🎮 Tebak Hero ML! Sebutkan nama hero dari suara ini!", m);
    } catch (e) {
        console.error(e);
        conn.reply(m.chat, "⚠️ Error: Gagal mengambil suara hero!", m);
    }
};

handler.help = ['tebakheroml'];
handler.tags = ['game'];
handler.command = /^tebakheroml$/i;
handler.limit = true;

module.exports = handler;