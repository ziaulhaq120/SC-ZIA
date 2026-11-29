const axios = require('axios');

let handler = async (m, { conn, text }) => {
    if (!text) throw `Masukkan link Pastebin!\n\nContoh:\n.pastebin https://pastebin.com/z77zNeZb`;

    await conn.sendMessage(m.chat, { react: { text: '⏳' }, quoted: m });

    try {
        const api = `)}&apikey=zia21`;
        const { data } = await axios.get(api);

        if (!data.status || !data.result) throw 'Gagal mengambil data dari Pastebin!';

        let isi = data.result;

        if (isi.length > 4000) {
            isi = isi.slice(0, 3900) + '\n\n...(dipotong)';
        }

        await conn.sendMessage(m.chat, {
            text: `📄 *Hasil Pastebin:*\n\n\`\`\`\n${isi}\n\`\`\``,
            quoted: m
        });

    } catch (e) {
        console.error(e);
        await conn.sendMessage(m.chat, {
            text: `🚫 Error: ${e.message || e}`,
            quoted: m
        });
    } finally {
        await conn.sendMessage(m.chat, { react: { text: '✅' }, quoted: m });
    }
};

handler.help = ['pastebin'];
handler.tags = ['tools'];
handler.command = /^pastebin$/i;
handler.limit = false;
handler.premium = false;

module.exports = handler;