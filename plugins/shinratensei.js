let handler = async (m, { conn }) => {
  let quotes = [
    "❝ Rasa sakit adalah cara untuk membawa kedamaian. ❞",
    "❝ Hanya dengan hidup, manusia tanpa sadar melukai orang lain. ❞",
    "❝ Terkadang, kamu harus merasakan sakit untuk memahami. ❞",
    "❝ Mereka yang tidak memahami rasa sakit, tidak akan pernah memahami arti kedamaian sejati. ❞",
    "❝ Cinta melahirkan pengorbanan... yang pada akhirnya melahirkan kebencian. ❞",
    "❝ Bagaimana kamu bisa menghancurkan kebencian jika kamu bahkan tidak memahaminya? ❞",
    "❝ Rasakan sakitnya, pahami sakitnya, terimalah sakitnya. ❞",
    "❝ Kita hanyalah manusia, yang bertindak atas nama balas dendam yang kita anggap 'keadilan'. ❞",
    "❝ Terlalu banyak yang mati di sini... Rasa sakit mereka yang menciptakanku. ❞",
    "❝ Rasa sakit akan membuatmu tumbuh. ❞"
  ];

  let quote = quotes[Math.floor(Math.random() * quotes.length)];

  let text = `*「 Azab Shinra Tensei 」*\n\n${quote}\n\n*itami o kanjiro*\n*itami o kangaero*\n*itami o shire*\n*itami o shiranu mono ni*\n*Honto no heiwa wa wakara*\n*koko yori. sekai no itami o*\n\n*SHINRA TENSEI!!!*\n\n*KAMERA ZOOM-IN KE WAJAH TERIAK!*\n*DUARRRRR!!!* Petir menyambar langit senja!\n*DUARRRRR!!!* Tiang listrik roboh menimpa pedagang cilok!\n*DUARRRRR!!!* Warga panik berhamburan!\n\n> *"ASTAGFIRULLAH! KENAPA INI BISA TERJADI?!"*\n> *"INI SEMUA KARENA TIDAK MAU PAHAM RASA SAKIT!"*\n\n*~ Saksikan kisah selengkapnya hanya di... Indosiar ~*`;

  await conn.sendMessage(m.chat, { text }, { quoted: m });
};

handler.help = ['shinratensei'];
handler.tags = ['anime', 'fun'];
handler.command = /^shinratensei$/i;

module.exports = handler;