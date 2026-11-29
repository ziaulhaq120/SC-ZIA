const uploadImage = require('../lib/uploadImage');
const fetch = require("node-fetch");
const axios = require("axios");

const btc = "btc-ziaulhaq"; // ✅ APIKEY

let handler = async (m, { 
  conn, 
  usedPrefix, 
  command, 
  args 
}) => {

  let q = m.quoted ? m.quoted : m;
  let mime = (q.msg || q).mimetype || q.mediaType || '';

  if (/image/g.test(mime) && !/webp/g.test(mime)) {

    await conn.reply(m.chat, '🍟 *Processing...*', m);

    try {
      const img = await q.download();
      if (!img) return m.reply("Gagal mengambil gambar.");

      let old = new Date();
      let out = await uploadImage(img);
      let apiUrl = '';

      /* ================= EFFECT COMMAND ================= */

      if (command === 'todisney') {
        apiUrl = ``;
      } else if (command === 'topixar') {
        apiUrl = ``;
      } else if (command === 'tocartoon') {
        apiUrl = ``;
      } else if (command === 'tocyberpunk') {
        apiUrl = ``;
      } else if (command === 'tovangogh') {
        apiUrl = ``;
      } else if (command === 'topixelart') {
        apiUrl = ``;
      } else if (command === 'tocomicbook') {
        apiUrl = ``;
      } else if (command === 'tohijab') {
        apiUrl = ``;
      } else if (command === 'tohitam' || command === 'hitamkan' || command === 'hytamkan') {
        apiUrl = ``;
      } else if (command === 'toputih') {
        apiUrl = ``;
      } else if (command === 'toghibli') {
        apiUrl = ``;
      }

      /* ================= AI EDIT IMAGE ================= */

      else if (command === 'editimg') {

        const text = args.join(" ");
        if (!text) {
          return m.reply(`Contoh:\n${usedPrefix + command} ubah langit jadi malam hari`);
        }

        let result = await imageedit(text, out);
        if (!result || !result.result) {
          return m.reply("Gagal memproses AI.");
        }

        await conn.sendMessage(m.chat, { 
          image: { url: result.result },
          caption: `🍟 *Fetching* : ${((new Date - old))} ms`
        }, { quoted: m });

        return;
      }

      else {
        return m.reply(`Command *${command}* tidak dikenali.`);
      }

      /* ================= SEND RESULT ================= */

      let buff = await fetch(apiUrl).then(res => res.buffer());

      await conn.sendMessage(m.chat, { 
        image: buff, 
        caption: `🍟 *Fetching* : ${((new Date - old))} ms`
      }, { quoted: m });

    } catch (e) {
      console.log(e);
      m.reply(`[ ! ] Terjadi kesalahan saat memproses gambar.`);
    }

  } else {
    m.reply(`Kirim atau reply gambar dengan caption *${usedPrefix + command}*`);
  }
};

handler.help = [
  'todisney','topixar','tocartoon','tocyberpunk',
  'tovangogh','topixelart','tocomicbook','tohijab',
  'tohitam','hitamkan','hytamkan','toputih',
  'toghibli','editimg'
];

handler.command = [
  'todisney','topixar','tocartoon','tocyberpunk',
  'tovangogh','topixelart','tocomicbook','tohijab',
  'tohitam','hitamkan','hytamkan','toputih',
  'toghibli','editimg'
];

handler.tags = ['maker'];
handler.premium = false;
handler.limit = 5;

module.exports = handler;


/* ================= FUNCTION IMAGE EDIT ================= */

async function imageedit(text, url) {
  try {
    const { data } = await axios.post(
      "",
      {
        text: text,
        url: url,
        apikey: btc
      }
    );
    return data;
  } catch (error) {
    console.log(error.response?.data || error);
    return null;
  }
}