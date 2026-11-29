const axios = require('axios');
const cheerio = require('cheerio');

async function ttdown(url) {
    try {
        if (!url.includes('tiktok.com')) throw new Error('Invalid url.');
        
        const { data: html, headers } = await axios.get('https://musicaldown.com/en');
        const $ = cheerio.load(html);
        
        const payload = {};
        $('#submit-form input').each((i, elem) => {
            const name = $(elem).attr('name');
            const value = $(elem).attr('value');
            if (name) payload[name] = value || '';
        });
        
        const urlField = Object.keys(payload).find(key => !payload[key]);
        if (urlField) payload[urlField] = url;
        
        const { data } = await axios.post('https://musicaldown.com/download', new URLSearchParams(payload).toString(), {
            headers: {
                'content-type': 'application/x-www-form-urlencoded; charset=UTF-8',
                cookie: headers['set-cookie'].join('; '),
                origin: 'https://musicaldown.com',
                referer: 'https://musicaldown.com/',
                'user-agent': 'Mozilla/5.0 (Linux; Android 15; SM-F958 Build/AP3A.240905.015) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.6723.86 Mobile Safari/537.36'
            }
        });
        
        const $$ = cheerio.load(data);
        
        const videoHeader = $$('.video-header');
        const bgImage = videoHeader.attr('style');
        const coverMatch = bgImage?.match(/url\((.*?)\)/);
        
        const downloads = [];
        $$('a.download').each((i, elem) => {
            const $elem = $$(elem);
            const type = $elem.data('event')?.replace('_download_click', '');
            const label = $elem.text().trim();
            downloads.push({
                type: type,
                label: label,
                url: $elem.attr('href')
            });
        });
        
        // Enhanced: Detect photo slides
        const imageSlides = [];
        
        // Method 1: Check for photo download buttons
        $$('a.download').each((i, elem) => {
            const $elem = $$(elem);
            const label = $elem.text().trim().toLowerCase();
            if (label.includes('photo') || label.includes('image')) {
                imageSlides.push($elem.attr('href'));
            }
        });
        
        // Method 2: Check for image elements in slideshow container
        $$('.slide-image, .image-slide, img.slide, .slide img, [class*="slide"] img, [class*="image"] img').each((i, elem) => {
            const src = $$(elem).attr('src');
            if (src && src.includes('http') && !src.includes('avatar') && !src.includes('user')) {
                imageSlides.push(src);
            }
        });
        
        // Method 3: Check for photo download sections
        if (imageSlides.length === 0) {
            $$('div.row:contains("Download Photos")').next().find('a').each((i, elem) => {
                const href = $$(elem).attr('href');
                if (href && href.includes('http')) {
                    imageSlides.push(href);
                }
            });
        }
        
        return {
            title: $$('.video-desc').text().trim(),
            author: {
                username: $$('.video-author b').text().trim(),
                avatar: $$('.img-area img').attr('src')
            },
            cover: coverMatch ? coverMatch[1] : null,
            downloads: downloads,
            image: imageSlides.length > 0 ? imageSlides : null,
            isSlideshow: imageSlides.length > 0
        };
    } catch (error) {
        throw new Error(error.message);
    }
}

let handler = async (m, { conn, args, usedPrefix, command }) => {
    if (!args[0]) throw `Masukkan URL TikTok!\n\nContoh:\n${usedPrefix + command} https://vt.tiktok.com/ZSL5XXXX/`;

    await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key }});

    try {
        let data = await ttdown(args[0]);
        
        if (!data.downloads || data.downloads.length === 0) {
            throw '❌ Tidak ada konten yang ditemukan!';
        }

        // Cari audio terlebih dahulu
        let audio = data.downloads.find(d => 
            d.label.includes('MP3') ||
            d.label.includes('DOWNLOAD MP3') ||
            d.label.toLowerCase().includes('audio')
        );

        // Handle photo slideshow
        if (data.isSlideshow && data.image && data.image.length > 0) {
            await m.reply(`📸 *Ditemukan ${data.image.length} foto slideshow*`);
            
            // Kirim semua gambar slideshow
            for (let i = 0; i < data.image.length; i++) {
                try {
                    await conn.sendFile(m.chat, data.image[i], `slide-${i+1}.jpg`, 
                        `📷 Slide ${i+1}/${data.image.length}`, m);
                    // Delay untuk menghindari rate limiting
                    if (i < data.image.length - 1) await new Promise(resolve => setTimeout(resolve, 1000));
                } catch (imgError) {
                    console.error(`Error sending image ${i+1}:`, imgError);
                }
            }
            
            // Kirim audio setelah selesai mengirim semua foto
            if (audio && audio.url) {
                await conn.sendMessage(m.chat, {
                    audio: { url: audio.url },
                    mimetype: 'audio/mpeg',
                    fileName: 'audio.mp3'
                }, { quoted: m });
            }
        } 
        
        // Handle video
        else {
            // Kumpulkan semua opsi video
            const videoOptions = data.downloads.filter(d => 
                d.label.includes('MP4') || 
                d.label.includes('VIDEO')
            );
            
            // Smart quality selection
            let selectedVideo = null;
            
            // Priority order: HD -> No Watermark -> Normal -> With Watermark -> First available
            selectedVideo = videoOptions.find(d => d.label.includes('[HD]')) ||
                          videoOptions.find(d => d.label.includes('MP4') && !d.label.includes('WATERMARK')) ||
                          videoOptions.find(d => d.label.includes('DOWNLOAD MP4') && !d.label.includes('WATERMARK')) ||
                          videoOptions.find(d => d.label.includes('MP4')) ||
                          videoOptions[0] ||
                          data.downloads[0];
            
            if (!selectedVideo) {
                throw '❌ Tidak ada opsi video yang ditemukan!';
            }
            
            const caption = `乂 *T I K T O K*\n\n` +
                           `📌 *Judul:* ${data.title || 'Tidak ada judul'}\n` +
                           `👤 *Author:* ${data.author.username || 'Unknown'}\n` +
                           `🎬 *Quality:* ${selectedVideo.label}`;
            
            await conn.sendFile(m.chat, selectedVideo.url, 'tiktok.mp4', caption, m);
            
            // Kirim audio jika ada
            if (audio && audio.url) {
                await conn.sendMessage(m.chat, {
                    audio: { url: audio.url },
                    mimetype: 'audio/mpeg',
                    fileName: 'audio.mp3'
                }, { quoted: m });
            }
        }

        await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key }});

    } catch (e) {
        console.error(e);
        await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key }});
        m.reply('❌ Gagal mengambil konten TikTok. Pastikan URL valid & publik.\nError: ' + e.message);
    }
}

handler.help = ['tiktok <url>'];
handler.command = /^(tiktokhd|tthd|tiktokdlhd)$/i;
handler.tags = ['downloader'];
handler.register = true;
handler.premium = true;

module.exports = handler;