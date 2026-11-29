const axios = require('axios');
const cheerio = require('cheerio');

async function ttdown(url) {
    try {
        if (!url.includes('tiktok.com')) throw new Error('Invalid TikTok URL');
        
        const { data: html, headers } = await axios.get('https://musicaldown.com/en', {
            timeout: 30000
        });
        const $ = cheerio.load(html);
        
        const payload = {};
        $('#submit-form input').each((i, elem) => {
            const name = $(elem).attr('name');
            const value = $(elem).attr('value');
            if (name) payload[name] = value || '';
        });
        
        const urlField = Object.keys(payload).find(key => !payload[key]);
        if (urlField) payload[urlField] = url;
        
        const { data: downloadPage } = await axios.post(
            'https://musicaldown.com/download', 
            new URLSearchParams(payload).toString(), 
            {
                headers: {
                    'content-type': 'application/x-www-form-urlencoded; charset=UTF-8',
                    cookie: headers['set-cookie']?.join('; ') || '',
                    origin: 'https://musicaldown.com',
                    referer: 'https://musicaldown.com/',
                    'user-agent': 'Mozilla/5.0 (Linux; Android 15; SM-F958 Build/AP3A.240905.015) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.6723.86 Mobile Safari/537.36'
                },
                timeout: 30000
            }
        );
        
        const $$ = cheerio.load(downloadPage);
        
        const title = $$('.video-desc').text().trim() || 'No Title';
        const author = $$('.video-author b').text().trim() || 'Unknown';
        
        const downloads = [];
        
        $$('a.download').each((i, elem) => {
            const $elem = $$(elem);
            const label = $elem.text().trim();
            const href = $elem.attr('href');
            
            if (href && href.includes('http')) {
                downloads.push({
                    label: label,
                    url: href,
                    isHD: label.includes('[HD]'),
                    isMP4: label.includes('MP4'),
                    isMP3: label.includes('MP3'),
                    hasWatermark: label.includes('WATERMARK')
                });
            }
        });
        
        console.log('Download options found:');
        downloads.forEach(d => {
            console.log(`- ${d.label}: ${d.url.substring(0, 60)}...`);
        });
        
        let bestVideo = null;
        
        bestVideo = downloads.find(d => d.label === 'DOWNLOAD MP4 [HD]');
        
        if (!bestVideo) bestVideo = downloads.find(d => d.label === 'DOWNLOAD MP4');
        
        if (!bestVideo) bestVideo = downloads.find(d => d.label === 'DOWNLOAD MP4 [WATERMARK]');
        
        if (!bestVideo) bestVideo = downloads.find(d => d.isHD && d.isMP4);
        
        if (!bestVideo) bestVideo = downloads.find(d => d.isMP4);
        
        if (!bestVideo && downloads.length > 0) bestVideo = downloads[0];
        
        const audio = downloads.find(d => d.isMP3);
        
        return {
            title: title,
            author: {
                username: author,
                avatar: $$('.img-area img').attr('src')
            },
            bestVideo: bestVideo,
            audio: audio ? { url: audio.url, label: audio.label } : null
        };
        
    } catch (error) {
        console.error('Error in ttdown:', error.message);
        throw new Error(`Gagal download: ${error.message}`);
    }
}

let handler = async (m, { conn, args, usedPrefix, command }) => {
    if (!args[0]) throw `Contoh: ${usedPrefix + command} https://vm.tiktok.com/ZSHoeJ2P3khqx-E74JJ/`;

    try {
        await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key }});
        
        const data = await ttdown(args[0]);
        
        if (!data.bestVideo) throw 'Video tidak ditemukan!';
        
        console.log('Selected video:', data.bestVideo.label);
        
        const caption = `乂 *T I K T O K  H D*\n\n` +
                       `📌 *Judul:* ${data.title}\n` +
                       `👤 *Author:* ${data.author.username}\n` +
                       `🎬 *Kualitas:* ${data.bestVideo.label}`;
        
        try {
            await conn.sendMessage(m.chat, {
                video: { url: data.bestVideo.url },
                caption: caption,
                fileName: `tiktok_hd.mp4`,
                mimetype: 'video/mp4'
            }, { quoted: m });
            
            if (data.audio) {
                await new Promise(resolve => setTimeout(resolve, 2000));
                await conn.sendMessage(m.chat, {
                    audio: { url: data.audio.url },
                    mimetype: 'audio/mpeg',
                    fileName: 'audio.mp3'
                }, { quoted: m });
            }
            
            await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key }});
            
        } catch (sendError) {
            console.error('Error send video:', sendError);
            
            await m.reply(`📥 *Download link HD:*\n${data.bestVideo.url}\n\n${caption}`);
            await conn.sendMessage(m.chat, { react: { text: "⚠️", key: m.key }});
        }
        
    } catch (e) {
        console.error('Handler error:', e);
        await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key }});
        await m.reply(`❌ Error: ${e.message}`);
    }
}

handler.help = ['tiktok <url>'];
handler.command = /^(tiktok|tiktokhd|tthd2)$/i;
handler.tags = ['downloader'];
handler.limit = true;

module.exports = handler;