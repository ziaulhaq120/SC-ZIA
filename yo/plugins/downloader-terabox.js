/* plugins/terabox.js
  type cjs
   code prompt ai by ZIA ULHAQ  
   *SUMBER*
https://whatsapp.com/channel/0029VaiYv3rAjPXJC4ipV23f
*/
   

const axios = require("axios");

let handler = async (m, { conn, args }) => {
  if (!args[0]) return m.reply("Masukkan URL Terabox!\n\nContoh:\n.terabox https://terabox.com/s/xxxxx");

  try {
    await conn.sendMessage(m.chat, { react: { text: "🕒", key: m.key }});

    let url = args[0];
    let api = `https://api.privatezia.biz.id/api/downloader/terabox?url=${encodeURIComponent(url)}`;
    let res = await axios.get(api);

    if (!res.data.status) {
      await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key }});
      return m.reply("Gagal mengambil data!");
    }

    let data = res.data.result.info;
    let list = data.list?.[0];

    if (!list) {
      await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key }});
      return m.reply("File tidak ditemukan!");
    }

    let download = data.dlink;
    let thumb = list.thumbs?.url2 || list.thumbs?.url1 || list.thumbs?.icon;

    let buffer = (await axios.get(download, { responseType: "arraybuffer" })).data;

    let mimetype = "";
    let filename = list.server_filename.toLowerCase();

    if (filename.endsWith(".mp4")) mimetype = "video/mp4";
    else if (filename.endsWith(".png") || filename.endsWith(".jpg") || filename.endsWith(".jpeg")) mimetype = "image/jpeg";
    else mimetype = "application/octet-stream";

    let caption = `*TERABOX DOWNLOADER*\n\n• Name : ${list.server_filename}\n• Size : ${list.size}`;

    if (mimetype.startsWith("video")) {
      await conn.sendMessage(m.chat, {
        video: buffer,
        caption,
        mimetype: "video/mp4",
        thumbnail: await (await axios.get(thumb, { responseType: "arraybuffer" })).data
      }, { quoted: m });
    } else if (mimetype.startsWith("image")) {
      await conn.sendMessage(m.chat, {
        image: buffer,
        caption
      }, { quoted: m });
    } else {
      await conn.sendMessage(m.chat, {
        file: buffer,
        mimetype,
        fileName: list.server_filename,
        caption
      }, { quoted: m });
    }

    await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key }});

  } catch (e) {
    await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key }});
    console.log(e);
    m.reply("Error, coba lagi.");
  }
};

handler.help = ["terabox"];
handler.tags = ["downloader"];
handler.command = /^terabox$/i;
handler.limit = 8;
handler.register = true;

module.exports = handler;