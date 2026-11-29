const axios = require("axios");

let handler = async (m, { text, usedPrefix, command }) => {
    if (!text) {
        return m.reply(`🚩 Contoh: *${usedPrefix + command} anime-portrait-generator Graceful and beautiful princess girl*`);
    }

    let [model, ...promptWords] = text.split(" ");
    let prompt = promptWords.join(" ");

    if (!model || !prompt) {
        return m.reply(`🚩 Gunakan format: *${usedPrefix + command} <model> <deskripsi gambar>*\n\n📌 *Daftar Model:*\n- anime-portrait-generator\n- fantasy-world-generator\n- cyberpunk-generator\n- gothic-art-generator\nDan masih banyak lagi...`);
    }

    try {
        let apiUrl = `https://api.vreden.my.id/api/artificial/deepimage/${encodeURIComponent(model)}?prompt=${encodeURIComponent(prompt)}&shape=portrait`;
        let { data } = await axios.get(apiUrl);

        if (!data || data.status !== 200 || !data.result || !data.result.status) {
            throw new Error(data.result?.message || "Gagal mendapatkan gambar!");
        }

        await conn.sendFile(m.chat, data.result.image, "image.jpg", `🖼️ *Deep Image AI*\n\n📌 *Model:* ${model}\n📝 *Prompt:* ${prompt}`, m);
    } catch (err) {
        console.error(err);
        m.reply(`🚩 ${err.message}`);
    }
};

handler.help = ["deepimage"];
handler.tags = ["ai"];
handler.command = /^deepimage$/i;

module.exports = handler;