/*
 * Plugin: Botakin Waifu
 * Author: @alfat.syah
 * API: https://api.privatezia.biz.id
 * Commands: botak, botakinwaifu
 */

const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

let handler = async (m, { conn, usedPrefix, command }) => {
  // Cek apakah reply gambar
  let q = m.quoted ? m.quoted : m;
  let mime = (q.msg || q).mimetype || q.mimetype || "";
  if (!mime || !mime.startsWith("image/")) {
    throw `Reply/kirim gambar dengan caption *${usedPrefix + command}*`;
  }
  
  // Download dan simpan gambar
  let media = await conn.downloadAndSaveMediaMessage(q, "botakinwaifu");
  let form = new FormData();
  form.append("image", fs.createReadStream(media));

  await m.reply("⏳ Lagi ngebotakin... bentar ya");

  try {
    const { data } = await axios.post(
      "https://api.privatezia.biz.id/api/ai/botakin-waifu",
      form,
      {
        headers: form.getHeaders(),
        responseType: "arraybuffer",
      }
    );

    await conn.sendFile(m.chat, data, "botak.jpg", "yahaha waifunya botak🤣🤣🗿", m);
  } catch (err) {
    console.error(err);
    // Tambahkan penanganan error yang lebih spesifik
    if (axios.isAxiosError(err) && err.response) {
      const apiError = err.response.data.toString();
      throw `❌ Gagal proses gambar. API Error: ${err.response.status} - ${apiError}`;
    } else {
      throw "❌ Gagal proses gambar! Coba ulangi.";
    }
  } finally {
    fs.unlinkSync(media);
  }
};

// Pakai regex biar fleksibel
handler.command = /^(botak|botakin(waifu)?)$/i;
handler.help = ["botak", "botakin", "botakinwaifu"].map(v => v + " <reply image>");
handler.tags = ["ai", "fun"];

module.exports = handler;