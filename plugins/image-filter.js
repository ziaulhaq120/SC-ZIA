const axios = require('axios');
const fs = require('fs');

const TYPE = ["coklat", "hitam", "nerd", "piggy", "carbon", "botak"];
const API = "https://negro.consulting/api/process-image";

async function Hitam(payload) {
  try {
    let baseImage;
    if (!payload.image || !payload.filter) {
      return {
        ok: false,
        message: "Gambar dan filter harus diisi.",
      };
    }
    if (/https?:\/\//gi.test(payload.image)) {
      const res = await axios({
        url: payload.image,
        method: "GET",
        responseType: "arraybuffer",
      });
      baseImage = Buffer.from(res.data).toString("base64");
    } else {
      baseImage = payload.image;
    }

    if (!TYPE.includes(payload.filter)) {
      return {
        ok: false,
        message: `Filter '${payload.filter}' tidak tersedia. Pilihan: ${TYPE.join(", ")}`,
      };
    }

    const response = await axios({
      url: API,
      method: "POST",
      data: {
        filter: payload.filter,
        imageData: "data:image/png;base64," + baseImage,
      },
    });

    response.data.buffer = Buffer.from(
      response.data.processedImageUrl.replace("data:image/png;base64,", ""),
      "base64"
    );

    return {
      ok: true,
      message: "Berhasil diproses.",
      result: response.data,
    };
  } catch (err) {
    return {
      ok: false,
      message: err.message || "Terjadi kesalahan",
    };
  }
}

let handler = async (m, { conn, args, usedPrefix, command }) => {
  let q = m.quoted ? m.quoted : m;
  let mime = (q.msg || q).mimetype || "";

  if (!mime) return m.reply(`Kirim/reply gambar dengan caption *${usedPrefix + command} <filter>*

 
*List filter*
- coklat
- hitam
- nerd
- piggy
- carbon
- botak`);
  if (!/image\/(jpe?g|png)/.test(mime)) return m.reply(`Format ${mime} tidak didukung!`);

  const filter = args[0];
  if (!filter || !TYPE.includes(filter)) {
    return m.reply(`Filter tidak valid. Pilihan:\n\n${TYPE.map(f => `- ${f}`).join("\n")}`);
  }

  m.reply("Sedang memproses gambar...");

  try {
    const imgData = await q.download();
    const base64 = imgData.toString("base64");

    const result = await Hitam({ filter, image: base64 });

    if (!result.ok) return m.reply("Gagal: " + result.message);

    await conn.sendFile(m.chat, result.result.buffer, `${filter}.png`, "*Berhasil!*", m);
  } catch (e) {
    console.error(e);
    m.reply("Gagal memproses gambar.");
  }
};

handler.help = ["image <filter>"];
handler.tags = ["image"];
handler.command = ["image"];
handler.premium = true;

module.exports = handler;