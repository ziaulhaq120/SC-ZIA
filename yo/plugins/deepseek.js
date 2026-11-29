/* plugins  deepseek
  type cjs
   code  by ZIA ULHAQ
   *SUMBER*
https://whatsapp.com/channel/0029Vb68QKB9xVJjlEm6Un1X */
   


const axios = require('axios');

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) return m.reply(`Contoh: ${usedPrefix + command} Apa itu AI?`);

  await conn.sendMessage(m.chat, {
    react: {
      text: '⏳',
      key: m.key
    }
  });

  try {
    const res = await axios.get(`https://api.privatezia.biz.id/api/ai/deepseek?query=${encodeURIComponent(text)}`);
    const result = res?.data?.result?.replace(/undefined/g, '').trim();

    if (!result) throw '❌ Gagal mendapatkan respons dari AI.';

    await conn.sendMessage(m.chat, {
      react: {
        text: '✅',
        key: m.key
      }
    });

    m.reply(result);
  } catch (err) {
    await conn.sendMessage(m.chat, {
      react: {
        text: '❌',
        key: m.key
      }
    });
    m.reply('❌ Gagal mengambil data dari API. Coba lagi nanti.');
  }
};

handler.help = ['deepseek <query>'];
handler.tags = ['ai'];
handler.command = /^deepseek$/i;
handler.register = true;
handler.limit = 5;

module.exports = handler;