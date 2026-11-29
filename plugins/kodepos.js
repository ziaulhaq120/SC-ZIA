const fetch = require('node-fetch');

let handler = async (m, { conn, args }) => {
    if (!args.length) return m.reply('⚠️ *Masukkan nama desa/kecamatan!* Contoh: `kodepos Pasiran Jaya`');

    let query = args.join(' ');
    let url = `https://api.siputzx.my.id/api/tools/kodepos?form=${encodeURIComponent(query)}`;

    try {
        let res = await fetch(url);
        let json = await res.json();

        if (!json.status || !json.data.length) throw '⚠️ *Kode pos tidak ditemukan!* Coba lagi dengan nama yang lebih spesifik.';

        let result = json.data.map(({ kodepos, desa, kecamatan, kota, provinsi }) => 
            `📍 *Desa:* ${desa}\n🏘️ *Kecamatan:* ${kecamatan}\n🏙️ *Kota:* ${kota}\n🌍 *Provinsi:* ${provinsi}\n📮 *Kode Pos:* ${kodepos}`
        ).join('\n\n');

        conn.reply(m.chat, `🔎 *Hasil Pencarian Kode Pos:*\n\n${result}`, m);
    } catch (err) {
        m.reply(`❌ *Terjadi kesalahan:* ${err}`);
    }
};

handler.help = ['kodepos <nama desa/kecamatan>'];
handler.tags = ['tools'];
handler.command = /^kodepos$/i;

module.exports = handler;