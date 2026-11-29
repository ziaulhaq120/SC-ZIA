const fetch = require('node-fetch');

let handler = async (m, { conn }) => {
  try {
    let res = await fetch('https://api.betabotz.eu.org/api/random/quotesjawa?apikey=Btz-zia');
    let json = await res.json();

    if (!json.quotes) throw 'Gagal mengambil quotes.';
    await m.reply(`*Kata Bijak Jawa:*\n\n"${json.quotes}"`);
  } catch (e) {
    console.error(e);
    m.reply('Maaf, tidak dapat mengambil quotes Jawa saat ini.');
  }
};

handler.help = ['jawa'];
handler.tags = ['quotes'];
handler.command = /^jawa$/i;
handler.register = false;

module.exports = handler;