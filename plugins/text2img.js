const fetch = require('node-fetch');

let handler = async (m, { conn, args, usedPrefix, command }) => {
  if (!args[0]) throw `Contoh:\n${usedPrefix + command} cat,fish`;

  try {
    let query = encodeURIComponent(args.join(' '));
    let url = `https://api.betabotz.eu.org/api/maker/text2img?text=${query}&apikey=Btz-zia`;

    let res = await fetch(url);
    if (!res.ok) throw `Gagal menghubungi API`;

    let buffer = await res.buffer();
    await conn.sendFile(m.chat, buffer, 'text2image.jpg', '', m);
  } catch (e) {
    console.error(e);
    throw '❌ Gagal membuat gambar dari teks.';
  }
};

handler.help = ['text2img <teks1,teks2>'];
handler.tags = ['maker'];
handler.command = /^text2img$/i;
handler.limit = true;
handler.premium = false;

module.exports = handler;