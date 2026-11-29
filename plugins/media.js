const axios = require('axios');
const cheerio = require('cheerio');

function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

async function mfsearch(query) {
    try {
        if (!query) throw new Error('Query is required.');
        
        // Ambil HTML search via px.nekolabs.my.id proxy
        const { data: html } = await axios.get(`https://px.nekolabs.my.id/${encodeURIComponent(`https://mediafiretrend.com/?q=${encodeURIComponent(query)}&search=Search`)}`);
        const $ = cheerio.load(html.data.content);
        
        // ambil 5 link file
        const links = shuffle(
            $('tbody tr a[href*="/f/"]').map((_, el) => $(el).attr('href')).get()
        ).slice(0, 5);
        
        // ambil detail masing-masing file
        const result = await Promise.all(links.map(async link => {
            const { data } = await axios.get(`https://px.nekolabs.my.id/${encodeURIComponent(`https://mediafiretrend.com${link}`)}`);
            const $ = cheerio.load(data.data.content);
            
            const raw = $('div.info tbody tr:nth-child(4) td:nth-child(2) script').text();
            const match = raw.match(/unescape\(['"`]([^'"`]+)['"`]\)/);
            const decoded = cheerio.load(decodeURIComponent(match[1]));
            
            return {
                filename: $('tr:nth-child(2) td:nth-child(2) b').text().trim(),
                filesize: $('tr:nth-child(3) td:nth-child(2)').text().trim(),
                url: decoded('a').attr('href'),
                source_url: $('tr:nth-child(5) td:nth-child(2)').text().trim(),
                source_title: $('tr:nth-child(6) td:nth-child(2)').text().trim()
            };
        }));
        
        return result;
    } catch (error) {
        throw new Error(error.message);
    }
}

let handler = async (m, { conn, text }) => {
    try {
        if (!text) return m.reply('⚠️ Masukkan kata kunci, contoh:\n.media action stuff');

        await m.reply('🔎 Mencari media...');

        const results = await mfsearch(text);
        if (!results || results.length === 0) return m.reply('❌ Tidak ada hasil ditemukan.');

        // kirim hasil ke chat
        let msg = '📄 *Hasil MediaFire:*\n\n';
        results.forEach((item, i) => {
            msg += `*${i+1}. ${item.filename}*\n`;
            msg += `Ukuran: ${item.filesize}\n`;
            msg += `Download: ${item.url}\n`;
            msg += `Sumber: ${item.source_title}\n\n`;
        });

        await m.reply(msg);

    } catch (err) {
        console.error(err);
        await m.reply(`❌ Gagal mengambil data media:\n${err.message}`);
    }
};

handler.help = ['media'];
handler.tags = ['downloader'];
handler.command = /^media$/i;

module.exports = handler;