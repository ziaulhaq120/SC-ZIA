const { parsePhoneNumber } = require('libphonenumber-js');

let handler = async (m, { conn, args, text }) => {
  let number;

  if (m.quoted) {
    number = m.quoted.sender;
  } else if (args[0]) {
    const raw = args[0].replace(/[^0-9]/g, '');
    number = raw + '@s.whatsapp.net';
  } else {
    number = m.sender;
  }

  try {
    const name = await conn.getName(number);
    const user = number.split('@')[0];

    await conn.sendMessage(m.chat, {
      text: `📱 Info Kontak:\n\n📛 Nama: ${name}\n📞 Nomor: wa.me/${user}`,
      mentions: [number]
    }, { quoted: m });
  } catch (e) {
    console.error(e);
    throw `❌ Gagal mendapatkan nama kontak. Pastikan nomor valid dan belum diblokir.`;
  }
};

handler.help = ['getkontak', 'cekname', 'cekcontact'];
handler.tags = ['tools', 'info'];
handler.command = /^getkontak|cekname|cekcontact$/i;
handler.limit = false;

module.exports = handler;