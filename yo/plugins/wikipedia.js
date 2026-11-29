/* plugins wikipedia type cjs
Skrep fruatre
*/
const axios = require("axios");
const cheerio = require("cheerio");

async function getWiki(query) {
  try {
    if (typeof query !== "string" || !query.trim()) {
      throw new Error("Masukkan kata kunci pencarian.");
    }

    const searchText = encodeURIComponent(query);
    const url = `https://id.m.wikipedia.org/wiki/${searchText}`;
    const { data } = await axios.get(url);
    const $ = cheerio.load(data);

    let description = $("#mf-section-0").find("p").text().trim();
    let thumb = $('meta[property="og:image"]').attr("content");

    if (!description) {
      throw new Error("Informasi tidak ditemukan.");
    }

    return {
      status: true,
      title: query,
      description,
      thumb,
      source: url,
    };
  } catch (err) {
    console.error("Error:", err.message);
    return {
      status: false,
      error: err.message || "Terjadi kesalahan.",
    };
  }
}

const handler = async (m, { text, command }) => {
  try {
    if (command === "wiki") {
      if (!text || typeof text !== "string") {
        return m.reply("Masukkan kata kunci pencarian! Contoh: .wiki Indonesia");
      }

      const result = await getWiki(text);

      if (!result.status) {
        return m.reply(`😹 ${result.error}`);
      }

      let response = `📚 *Wikipedia: ${result.title}*\n\n${result.description}\n\n🔗 Sumber: ${result.source}`;

      if (result.thumb) {
        try {
          await m.reply({ image: { url: result.thumb }, caption: response });
        } catch (err) {
          console.error("Gagal mengirim gambar:", err.message);
          await m.reply(response);
        }
      } else {
        await m.reply(response);
      }
    }
  } catch (error) {
    console.error(error);
    m.reply("Terjadi kesalahan saat mengambil data.");
  }
};

handler.command = ["wiki"];
handler.tags = ["info"];
handler.limit = true;

module.exports = handler;