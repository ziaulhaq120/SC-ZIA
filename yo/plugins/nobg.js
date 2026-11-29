let fetch = require('node-fetch');
let uploadImage = require('../lib/uploadImage');

let handler = async (m, { conn, usedPrefix, command }) => {
  try {
    const q = m.quoted ? m.quoted : m;
    const mime = (q.msg || q).mimetype || q.mediaType || '';
    
    if (/^image/.test(mime) && !/webp/.test(mime)) {
      const img = await q.download();
      const out = await uploadImage(img);
      
      await conn.sendMessage(m.chat, { 
        react: { text: '🕐', key: m.key }
      });
      
      const encodedUrl = encodeURIComponent(out);
      const removeBgUrl = `https://anabot.my.id/api/ai/removebg?imageUrl=${encodedUrl}&apikey=freeApikey`;
      
      const removeBgResponse = await fetch(removeBgUrl);
      if (!removeBgResponse.ok) {
        throw new Error(`Remove BG API Error: ${removeBgResponse.status}`);
      }
      
      const removeBgData = await removeBgResponse.json();
      
      if (!removeBgData.success || !removeBgData.data || !removeBgData.data.result) {
        throw new Error('Gagal menghapus background');
      }
      
      await conn.sendMessage(m.chat, { 
        react: { text: '🕑', key: m.key }
      });
      
      const noBgImageUrl = removeBgData.data.result;
      
      const hdEncodedUrl = encodeURIComponent(noBgImageUrl);
      const hdUrl = `https://apiziaul.vercel.app/api/generator/hd?url=${hdEncodedUrl}`;
      
      const hdResponse = await fetch(hdUrl);
      if (!hdResponse.ok) {
        throw new Error(`HD API Error: ${hdResponse.status}`);
      }
      
      const hdImageBuffer = await hdResponse.buffer();
      
      await conn.sendMessage(m.chat, { 
        react: { text: '✅', key: m.key }
      });
      
      conn.sendFile(m.chat, hdImageBuffer, 'nobg_hd.jpg', 'ɪɴɪ ʜᴀsɪʟɴʏᴀ', m);
      
    } else {
      m.reply(`Kirim gambar dengan caption *${usedPrefix + command}* atau tag gambar yang sudah dikirim.`);
    }
  } catch (e) {
    console.error(e);
    await conn.sendMessage(m.chat, { 
      react: { text: '❌', key: m.key }
    });
    m.reply(`❌ Error: ${e.message}`);
  }
}

handler.command = handler.help = ['removebg', 'nobg'];
handler.tags = ['tools'];
handler.limit = 5;
handler.register = true;

module.exports = handler;