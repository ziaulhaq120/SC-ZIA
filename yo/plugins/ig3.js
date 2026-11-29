const axios = require("axios");
const cheerio = require("cheerio");

let handler = async (m, { conn, text }) => {
  if (!text) return m.reply("📸 Masukkan URL Instagram!\n\nContoh: .ig3 https://www.instagram.com/p/xxxxxx");

  try {
    m.reply("⏳ Sedang mengambil data...");

    const encoded = encodeURIComponent(text);
    const res = await axios.get("https://igram.website/content.php?url=" + encoded, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "Mozilla/5.0 (Linux; Android 10; Termux) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
      }
    });

    const json = res.data;
    if (!json.html) throw new Error("Gagal mengambil HTML, mungkin URL tidak valid.");

    const $ = cheerio.load(json.html);
    const thumb = $("img.w-100").attr("src");
    const caption = $("p.text-sm").text().trim();
    const download = $('a:contains("Download HD")').attr("href");
    const user = json.username || "unknown";

    if (!download) throw new Error("Gagal menemukan link download.");

    const captionText = `📷 *Instagram Downloader*\n\n👤 *User:* ${user}\n💬 *Caption:* ${caption || "Tidak ada caption"}\n🔗 *Link:* ${text}`;

    await conn.sendFile(m.chat, thumb, "thumbnail.jpg", captionText, m);
    await conn.sendFile(m.chat, download, "ig.mp4", captionText, m);

  } catch (e) {
    console.log(e);
    m.reply("🚩 Terjadi kesalahan saat mengambil data Instagram!");
  }
};

handler.help = ["ig3"];
handler.tags = ["downloader"];
handler.command = /^ig3$/i;

module.exports = handler;