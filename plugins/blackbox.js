/* plugins  blackbox type cjs
  tqto kiuur 
   code  by ZIA ULHAQ
   *SUMBER*
https://whatsapp.com/channel/0029VbB2nGuDZ4LWVu9nlY1h
   ai yang buat bang jadi gak kaku tangan ku coding*/


const axios = require('axios');

let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) throw `Masukkan pertanyaan atau perintah!\n\n*Contoh:* ${usedPrefix + command} apa itu javascript`;

    try {
        await conn.sendMessage(m.chat, {
            react: {
                text: '⏳',
                key: m.key
            }
        });

        const res = await axios.get(`https://api.ziaul.my.id/api/ai/blackbox?query=${encodeURIComponent(text)}`);
        const result = res.data?.result;

        if (!result) throw '❌ Gagal mendapatkan respon dari AI.';

        await conn.sendMessage(m.chat, {
            react: {
                text: '✅',
                key: m.key
            }
        });

        await conn.sendMessage(m.chat, {
            text: `🤖 *BlackBox AI*\n\n${result}`
        });

    } catch (e) {
        await conn.sendMessage(m.chat, {
            react: {
                text: '❌',
                key: m.key
            }
        });

        console.log('[BLACKBOX ERROR]', e);
        throw '❌ Terjadi kesalahan saat mengambil respon dari AI.';
    }
};

handler.help = handler.command = ['blackbox', 'bb'];
handler.tags = ['ai'];
handler.register = true;
handler.limit = 5;

module.exports = handler;