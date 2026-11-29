/* plugins  TTS qwen
  type cjs
   code  by ZIA ULHAQ
   *SUMBER*
https://whatsapp.com/channel/0029VbB2nGuDZ4LWVu9nlY1h
   ai yang buat bang jadi gak kaku tangan ku coding*/


const axios = require('axios');

let handler = async (m, { conn, text, command }) => {
  if (!text) {
    return m.reply(`Contoh:\n.${command} halo halo|Dylan\n\nList Voice:\nDylan, Sunny, Jada, Cherry, Ethan, Serena, Chelsie`)
  }

  let [query, voice] = text.split('|').map(v => v.trim());
  if (!query) return m.reply('Masukkan teks yang ingin diubah ke suara.');
  if (!voice) voice = 'Dylan';

  try {
    await conn.sendMessage(m.chat, { react: { text: '🎙️', key: m.key } });

    const { data } = await axios.get(`https://api.privatezia.biz.id/api/tts/qwen?text=${encodeURIComponent(query)}&voice=${encodeURIComponent(voice)}`);

    if (!data.status || !data.result?.url) throw 'Gagal mengambil suara dari API.';

    const audio = await axios.get(data.result.url, { responseType: 'arraybuffer' });

    await conn.sendMessage(m.chat, {
      audio: audio.data,
      mimetype: 'audio/mpeg',
      ptt: false,
      fileName: `${data.result.voice}-${Date.now()}.mp3`
    }, { quoted: m });

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

  } catch (err) {
    console.error(err);
    m.reply('❌ Gagal menghasilkan suara. Coba lagi nanti.');
  }
};

handler.help = ['qwen <teks>|<voice>'];
handler.tags = ['tools'];
handler.command = /^qwen$/i;
handler.register = true;
handler.register = true;
handler.limit = 5;

module.exports = handler;