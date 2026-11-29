const axios = require('axios');
const crypto = require('crypto');

const COMMON_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K)',
  'Accept': 'application/json',
  'content-type': 'application/json'
};

const delay = ms => new Promise(res => setTimeout(res, ms));

class Supawork {
  async getPresigned() {
    const res = await axios.get(
      'https://supawork.ai/supawork/headshot/api/sys/oss/token?f_suffix=png&get_num=3&unsafe=1',
      { headers: COMMON_HEADERS }
    );

    if (res.data?.code === 100000 && res.data.data.length)
      return res.data.data[0];

    throw new Error('Gagal ambil URL presigned');
  }

  async upload(buffer) {
    const urls = await this.getPresigned();

    const up = await axios.put(urls.put, buffer, {
      headers: { 'Content-Type': 'image/png', 'Content-Length': buffer.length }
    });

    if (up.status === 200) return urls.get;
    throw new Error('Upload gagal');
  }

  async generate(imageUrl, identity, prompt) {
    const json = {
      identity_id: identity,
      aigc_app_code: "image_to_image_generator",
      model_code: "google_nano_banana",
      custom_prompt: prompt,
      aspect_ratio: "match_input_image",
      image_urls: [imageUrl],
      currency_type: "silver"
    };

    const res = await axios.post(
      'https://supawork.ai/supawork/headshot/api/media/image/generator',
      json,
      { headers: COMMON_HEADERS }
    );

    if (res.data?.code === 100000) return true;
    throw new Error('Generate gagal');
  }

  async check(identity) {
    const url = `https://supawork.ai/supawork/headshot/api/media/aigc/result/list/v1?page_no=1&page_size=10&identity_id=${identity}`;

    for (let i = 0; i < 15; i++) {
      const res = await axios.get(url, { headers: COMMON_HEADERS });

      let dt = res.data?.data?.list?.[0];
      if (dt?.status === 1 && dt.list?.[0]?.status === 1) {
        let final = dt.list[0].url?.[0];
        if (final) return final;
      }

      await delay(5000);
    }

    throw new Error('Timeout nunggu hasil');
  }

  async create(buffer, prompt) {
    const identity = crypto.randomUUID();
    const sUrl = await this.upload(buffer);
    await this.generate(sUrl, identity, prompt);
    const rUrl = await this.check(identity);
    return rUrl;
  }
}

const supawork = new Supawork();

let handler = async (m, { conn, text, usedPrefix, command }) => {
  try {
    const q = m.quoted ? m.quoted : m;
    const mime = (q.msg || q).mimetype || "";

    if (!mime.startsWith("image"))
      return m.reply(`❌ Reply gambar dengan caption *${usedPrefix + command} prompt*`);

    if (!text) return m.reply(`❌ Masukkan prompt!`);

    await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key }});

    const buffer = await q.download();
    const resultUrl = await supawork.create(buffer, text);

    await conn.sendMessage(m.chat, {
      caption: "ɪɴɪ ʜᴀsɪʟɴʏᴀ",
      image: { url: resultUrl }
    }, { quoted: m });

    await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key }});

  } catch (e) {
    await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key }});
    m.reply("❌ Error: " + e.message);
  }
};

handler.help = ['banana2 <prompt>'];
handler.tags = ['ai'];
handler.command = /^(banana2|nano2)$/i;

module.exports = handler;