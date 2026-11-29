const axios = require('axios');

let handler = async (m, { conn }) => {
    try {
        const res = await axios.get('https://api.waifu.pics/sfw/waifu');
        const img = res.data.url;
        if (!img) throw 'Gagal mengambil gambar waifu.';

        await conn.sendMessage(m.chat, {
            image: { url: img },
            caption: '*Nih Waifumu~*'
        }, { quoted: m });

    } catch (e) {
        console.error(e);
        m.reply('Gagal mengambil waifu. Coba lagi nanti.');
    }
};

handler.help = ['waifu'];
handler.tags = ['anime'];
handler.command = /^waifu$/i;
handler.limit = true;

module.exports = handler;