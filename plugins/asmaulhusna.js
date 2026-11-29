const fetch = require('node-fetch');

let handler = async (m, { conn, args, command }) => {
    if (command === 'listasmaulhusna') {
        let list = [];
        for (let i = 1; i <= 99; i++) {
            list.push(`• ${i}. [Asmaul Husna]`);
        }
        return m.reply(`📿 *Daftar Asmaul Husna:*\n\n${list.join('\n')}\n\nGunakan *!asmaulhusna <nomor>* untuk melihat detail.`);
    }

    if (!args[0]) return m.reply('Masukkan nomor Asmaul Husna!\n\nContoh: *.asmaulhusna 1*');

    try {
        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });

        let nomor = parseInt(args[0]);
        if (isNaN(nomor) || nomor < 1 || nomor > 99) {
            return m.reply('⚠️ Nomor Asmaul Husna hanya dari 1 - 99!');
        }

        let apiUrl = `https://api.vreden.my.id/api/islami/asmaulhusna/v2?nomor=${nomor}`;
        let response = await fetch(apiUrl);
        let data = await response.json();

        if (data.status === 200) {
            let result = data.result;
            let text = `📿 *Asmaul Husna Nomor ${result.number}*\n\n` +
                       `🕌 *Arab:* ${result.arab}\n` +
                       `📖 *Latin:* ${result.latin}\n` +
                       `📝 *Terjemahan:* ${result.translate_id} (${result.translate_en})`;

            await m.reply(text);
            await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
        } else {
            m.reply('⚠️ Gagal mendapatkan data.');
        }

    } catch (e) {
        console.error('Error:', e);
        m.reply('⚠️ Terjadi kesalahan saat menghubungi server. Coba lagi nanti.');
    }
};

handler.help = ['asmaulhusna <nomor>', 'listasmaulhusna'];
handler.tags = ['islami'];
handler.command = /^(asmaulhusna|listasmaulhusna)$/i;

module.exports = handler;