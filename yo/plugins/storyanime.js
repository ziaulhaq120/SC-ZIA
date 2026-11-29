let fetch = require('node-fetch');
let handler = async (m, { conn }) => {
  try {
    await conn.reply(m.chat, '⏳ Tunggu sebentar, sedang mengambil story anime...', m);
    
    // API endpoint untuk random anime video
    let apis = [
      'https://api.xyroinee.xyz/api/anime/random-anime-video?apikey=yourkey',
      'https://api.lolhuman.xyz/api/random/anime?apikey=yourkey',
      'https://api.neoxr.eu.org/api/anime?apikey=yourkey'
    ];
    
    let apiUrl = apis[Math.floor(Math.random() * apis.length)];
    
    let res = await fetch(apiUrl);
    if (!res.ok) throw new Error(`API Error: ${res.status}`);
    
    let data = await res.json();
    
    let videoUrl;
    
    // Handle berbagai format response API
    if (data.url) {
      videoUrl = data.url;
    } else if (data.result) {
      videoUrl = data.result;
    } else if (data.data && data.data.url) {
      videoUrl = data.data.url;
    } else {
      // Fallback ke API alternatif
      const fallbackRes = await fetch('https://api.lolhuman.xyz/api/random/anime?apikey=dannlaina');
      const fallbackData = await fallbackRes.json();
      videoUrl = fallbackData.result;
    }
    
    if (!videoUrl) {
      throw new Error('Tidak mendapatkan URL video');
    }
    
    await conn.sendFile(m.chat, videoUrl, 'anime_story.mp4', 
      `🎬 *STORY ANIME*\n\n` +
      `📁 *Format:* Video MP4\n` +
      `📥 *Status:* Berhasil Diunduh\n\n` +
      `_Powered by Random Anime API_`, 
    m);
    
  } catch (e) {
    console.error(e);
    
    // Fallback jika semua API gagal
    try {
      const fallbackVideos = [
        'https://c.top4top.io/m_25827s7zm0.mp4',
        'https://d.top4top.io/m_2582m4vwu0.mp4',
        'https://e.top4top.io/m_2582ltqkq0.mp4'
      ];
      
      const randomVideo = fallbackVideos[Math.floor(Math.random() * fallbackVideos.length)];
      
      await conn.sendFile(m.chat, randomVideo, 'anime_story.mp4', 
        `🎬 *STORY ANIME*\n\n` +
        `📁 *Format:* Video MP4\n` +
        `📥 *Status:* Fallback Video\n\n` +
        `_Menggunakan video backup_`, 
      m);
      
    } catch (fallbackError) {
      await conn.reply(m.chat, `❌ *Error:* Gagal mengambil story anime\n\nSilakan coba beberapa saat lagi.`, m);
    }
  }
};

handler.help = ['storyanime'];
handler.tags = ['downloader', 'anime'];
handler.command = /^(storyanime|animevideo|randomanime)$/i;
handler.limit = true;
handler.premium = false;
module.exports = handler;