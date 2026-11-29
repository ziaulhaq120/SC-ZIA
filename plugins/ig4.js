const axios = require('axios');
const cheerio = require('cheerio');

function generateLoadToken(pageLoad) {
    const randomPart = Math.random().toString(36).substring(2, 15);
    return `${pageLoad}.${randomPart}.${Date.now().toString(36)}`;
}

async function getThumbnailBuffer(url) {
    try {
        const response = await axios.get(url, { 
            responseType: 'arraybuffer',
            headers: {
                'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36'
            },
            timeout: 5000
        });
        return Buffer.from(response.data);
    } catch (error) {
        return null;
    }
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) throw `*Contoh:* ${usedPrefix}${command} https://www.instagram.com/reel/xxx/`;
    
    if (!text.includes('instagram.com')) throw 'URL Instagram tidak valid!';
    
    await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });

    try {
        const pageLoad = Date.now() - 1000;
        const loadToken = generateLoadToken(pageLoad);
        
        const formData = new URLSearchParams();
        formData.append('link', text);
        formData.append('downloader', 'video');
        formData.append('pageLoad', pageLoad.toString());
        formData.append('loadToken', loadToken);

        const response = await axios.post('https://indownloader.app/request', formData, {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                'Accept': 'application/json, text/javascript, */*; q=0.01',
                'X-Requested-With': 'XMLHttpRequest',
                'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Mobile Safari/537.36',
                'Referer': 'https://indownloader.app/video-downloader'
            }
        });

        const data = response.data;
        
        console.log('API Response:', JSON.stringify(data, null, 2));

        if (data.error) {
            throw new Error(`API Error: ${data.message || 'Unknown error'}`);
        }

        if (!data.html) {
            throw new Error('Respons API tidak mengandung HTML');
        }

        const $ = cheerio.load(data.html);
        
        const downloadLink = $('a[download]').attr('href');
        const thumbnailSrc = $('img').attr('src');
        
        if (!downloadLink) {
            throw new Error('Tidak ada link download ditemukan dalam HTML');
        }

        const fullDownloadUrl = downloadLink.startsWith('http') ? downloadLink : `https://indownloader.app${downloadLink}`;
        const fullThumbnailUrl = thumbnailSrc?.startsWith('http') ? thumbnailSrc : thumbnailSrc ? `https://indownloader.app${thumbnailSrc}` : null;

        let mediaCount = 0;

        if (fullThumbnailUrl) {
            const thumbnailBuffer = await getThumbnailBuffer(fullThumbnailUrl);
            
            await conn.sendMessage(m.chat, {
                image: thumbnailBuffer || { url: fullThumbnailUrl },
                caption: `*Instagram Downloader*\n📸 Thumbnail`,
                contextInfo: thumbnailBuffer ? {
                    externalAdReply: {
                        title: 'Instagram Downloader',
                        body: 'Thumbnail video',
                        thumbnail: thumbnailBuffer,
                        mediaType: 1,
                        sourceUrl: text,
                        renderLargerThumbnail: true
                    }
                } : undefined
            }, { quoted: m });
            
            mediaCount++;
            await new Promise(resolve => setTimeout(resolve, 1500));
        }

        await conn.sendMessage(m.chat, {
            video: { url: fullDownloadUrl },
            caption: `*Instagram Downloader*\n📹 Video Reels`
        }, { quoted: m });
        
        mediaCount++;

        await conn.sendMessage(m.chat, { 
            text: `✅ *Berhasil mengunduh ${mediaCount} media*` 
        }, { quoted: m });
        
        await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });

    } catch (err) {
        console.error('Error details:', err);
        
        let errorMessage = '❌ Error: ' + (err.message || err);
        
        if (err.response) {
            errorMessage += `\nStatus: ${err.response.status}`;
            errorMessage += `\nData: ${JSON.stringify(err.response.data)}`;
        }
        
        await m.reply(errorMessage);
        await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
    }
};

handler.help = ['ig4 <url>'];
handler.tags = ['downloader'];
handler.command = /^(ig4|instagram4|igdl4)$/i;
handler.limit = true;

module.exports = handler;