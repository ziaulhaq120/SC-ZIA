const axios = require('axios');
const fetch = require('node-fetch');

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) return m.reply(`Contoh penggunaan:\n${usedPrefix + command} halo`);

  try {
    const response = await axios.get(`https://api.siputzx.my.id/api/ai/metaai?query=${encodeURIComponent(text)}`);
    const { status, data } = response.data;
    if (!status) return m.reply('❌ MetaAI tidak merespon.');

    const thumbnail = await (await fetch('https://files.catbox.moe/j4bwmo.jpeg')).buffer();

    await conn.sendMessage(m.chat, {
      text: `${data}\n\n💬 Powered by Zia-MD`,
      contextInfo: {
        externalAdReply: {
          showAdAttribution: true,
          title: "Meta AI",
          body: "AI Chat Assistant",
          sourceUrl: "https://www.meta.ai",
          mediaType: 1,
          renderLargerThumbnail: true,
          thumbnail
        }
      }
    }, { quoted: m });

  } catch (e) {
    console.error(e);
    m.reply('🚩 Terjadi kesalahan saat menghubungi MetaAI.');
  }
};

handler.help = ['metaai <teks>'];
handler.tags = ['ai'];
handler.command = /^metaai$/i;

module.exports = handler;