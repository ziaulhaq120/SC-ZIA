const axios = require('axios');

let handler = async (m, { conn, args, command, text }) => {
  const createMail = async () => {
    try {
      const res = await axios.get("https://dropmail.me/api/graphql/web-test-wgq6m5i?query=mutation%20%7BintroduceSession%20%7Bid%2C%20expiresAt%2C%20addresses%20%7Baddress%7D%7D%7D");
      return res.data.data.introduceSession;
    } catch (error) {
      console.error(error);
      throw 'Gagal membuat tempmail.';
    }
  };

  const getInbox = async (id) => {
    try {
      const query = `query ($id: ID!) {session(id:$id) { addresses {address}, mails {rawSize, fromAddr, toAddr, downloadUrl, text, headerSubject}}}`;
      const variables = { id };
      const res = await axios.get(`https://dropmail.me/api/graphql/web-test-wgq6m5i?query=${encodeURIComponent(query)}&variables=${encodeURIComponent(JSON.stringify(variables))}`);
      return res.data;
    } catch (error) {
      console.error(error);
      throw 'Gagal mengambil inbox.';
    }
  };

  if (command === 'tempmail-create') {
    try {
      const res = await createMail();
      const email = res.addresses[0].address;

      const teks = `*[  Temp Mail  ]*\n\n` +
        `📩 *Id:* ${res.id}\n` +
        `📧 *Email:* ${email}\n` +
        `_Email ini akan expired dalam 10 menit._\n\n` +
        `Untuk cek inbox, gunakan perintah:\n.tempmail-inbox ${res.id}`;

      await conn.sendMessage(m.chat, { text: teks }, { quoted: m });

    } catch (e) {
      m.reply(`${e}`);
    }
  }

  if (command === 'tempmail-inbox') {
    if (!text) return m.reply('Masukkan ID-nya.\nContoh: .tempmail-inbox <id>');
    try {
      const res = await getInbox(text);
      if (res.errors) {
        const err = res.errors[0]?.message;
        if (err === 'session_not_found') return m.reply('Session tidak ditemukan.');
        if (err === 'invalid_id') return m.reply('ID tidak valid.');
      }

      const mails = res.data?.session?.mails || [];

      if (!mails.length) {
        return m.reply('📭 Inbox kosong.\nSilakan coba lagi nanti dengan:\n.tempmail-inbox ' + text);
      }

      let teks = '*[  Temp Mail Inbox  ]*\n\n';
      for (let mail of mails) {
        teks += `📌 *Subjek:* ${mail.headerSubject}\n`;
        teks += `📩 *Pesan:* ${mail.text}\n`;
        teks += `👤 *Dari:* ${mail.fromAddr}\n\n`;
      }

      await conn.sendMessage(m.chat, { text: teks }, { quoted: m });

    } catch (e) {
      m.reply(`Terjadi kesalahan:\n${e}`);
    }
  }
};

handler.help = ['tempmail-create', 'tempmail-inbox <id>'];
handler.tags = ['tools'];
handler.command = /^tempmail-(create|inbox)$/i;

module.exports = handler;