const fetch = require('node-fetch');

let handler = async (m, { conn }) => {
  try {
    let res = await fetch('https://api.betabotz.eu.org/api/randomtext/aceh?apikey=Btz-zia');
    let json = await res.json();

    if (!json.hasl) throw 'Gagal mengambil data kutipan.';
    await m.reply(`*Kata Bijak Aceh:*\n\n"${json.hasl}"`);
  } catch (e) {
    console.error(e);
    m.reply('Maaf, tidak dapat mengambil kutipan Aceh saat ini.');
  }
};

handler.help = ['aceh'];
handler.tags = ['quotes'];
handler.command = /^aceh$/i;
handler.register = false;

module.exports = handler;