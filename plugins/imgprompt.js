const axios = require("axios");
const FormData = require("form-data");

let handler = async (m, { conn }) => {
  let q = m.quoted ? m.quoted : m;
  let mime = (q.msg || q).mimetype || "";

  if (!/image\/(jpe?g|png)/.test(mime)) {
    throw "❌ Kirim atau reply gambar (jpg/png) untuk mendapatkan prompt AI.";
  }

  m.reply('_⏳ Mengidentifikasi gambar, mohon tunggu..._');

  try {
    let media = await q.download();

    const form = new FormData();
    form.append("image", media, {
      filename: "image.jpg",
      contentType: mime
    });

    const res = await axios.post("https://www.laurine.site/api/ai/imgtoprompt", form, {
      headers: form.getHeaders()
    });

    if (!res.data?.status || !res.data?.data?.result) {
      throw "❌ Gagal mendapatkan prompt dari API.";
    }

    let prompt = res.data.data.result;
    await m.reply(`🎨 *Hasil Prompt:*\n\n${prompt}`);
  } catch (e) {
    console.error(e);
    m.reply("❌ Gagal mendapatkan prompt dari gambar.");
  }
};

handler.help = ["imgprompt"];
handler.tags = ["ai"];
handler.command = /^imgprompt$/i;
handler.limit = true;

module.exports = handler;