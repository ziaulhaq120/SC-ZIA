const axios = require("axios");
const cheerio = require("cheerio");

async function gsmdetail(url) {
    try {
        const { data } = await axios.get(url, {
            headers: { "User-Agent": "Mozilla/5.0" }
        });

        const $ = cheerio.load(data);

        const name = $("h1").first().text().trim();
        const image = $(".specs-photo-main img").attr("src");
        const release = $(".specs-brief-accent").text().trim();

        const specs = {};

        $("#specs-list table").each((_, table) => {
            const category = $(table).find("th").first().text().trim();
            if (!category) return;

            specs[category] = {};

            $(table).find("tr").each((_, row) => {
                const key = $(row).find("td").first().text().trim();
                const val = $(row).find("td").last().text().trim();
                if (key && val) specs[category][key] = val;
            });
        });

        return { 
            status: true, 
            result: { 
                name, 
                image,
                release,
                specs,
                url
            } 
        };
    } catch (error) {
        return { status: false, error: error.message };
    }
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) {
        throw `*Contoh:* ${usedPrefix + command} redmi 15 pro`;
    }

    await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });

    try {
        const url = `https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName=${encodeURIComponent(text)}`;
        
        const { data } = await axios.get(url, {
            headers: { "User-Agent": "Mozilla/5.0" }
        });

        const $ = cheerio.load(data);
        
        const firstResult = $(".makers li").first();
        
        if (!firstResult.length) {
            throw "Tidak ada hasil ditemukan";
        }

        const brand = firstResult.find("span").first().text().trim();
        const model = firstResult.find("strong span").text().trim();
        const href = firstResult.find("a").attr("href");
        const fullName = (brand + " " + model).replace(/\s+/g, " ");
        const detailUrl = "https://www.gsmarena.com/" + href;

        await conn.sendMessage(m.chat, { react: { text: "⬇️", key: m.key } });

        const detail = await gsmdetail(detailUrl);
        
        if (!detail.status) {
            throw detail.error;
        }

        const specsList = [];
        let specsCount = 0;
        
        for (const [category, items] of Object.entries(detail.result.specs)) {
            specsList.push(`*${category}*`);
            for (const [key, val] of Object.entries(items)) {
                if (specsCount < 20) {
                    specsList.push(`• ${key}: ${val}`);
                    specsCount++;
                }
            }
            specsList.push('');
        }

        const caption = `📱 *${detail.result.name}*\n` +
                       `📅 ${detail.result.release || 'Release info tidak tersedia'}\n\n` +
                       specsList.slice(0, 25).join('\n') + '\n' +
                       (specsCount > 20 ? '\n_Dan spesifikasi lainnya..._' : '');

        await conn.sendMessage(m.chat, {
            text: caption,
            contextInfo: {
                externalAdReply: {
                    title: "GSMArena",
                    body: fullName,
                    thumbnailUrl: detail.result.image,
                    sourceUrl: detail.result.url,
                    mediaType: 1,
                    renderLargerThumbnail: true
                }
            }
        }, { quoted: m });

        await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });

    } catch (e) {
        console.error(e);
        await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
        throw `❌ Error: ${e.message || e}`;
    }
}

handler.help = ["gsmarena <nama hp>"]
handler.tags = ["internet"]
handler.command = /^(gsmarena|gsm)$/i
handler.limit = true

module.exports = handler