/*
Name : Tools NpmList
Type : Plugins CJS
Sumber : https://whatsapp.com/channel/0029VaylUlU77qVT3vDPjv11
*/
const fs = require("fs-extra");

let handler = async (m, { q, conn }) => {
  let lala = JSON.parse(fs.readFileSync("./package.json"));
  let listmodule = Object.keys(lala.dependencies);
  let nono = Object.entries(lala.dependencies);
  let teks = "\n\n┌────┿  *LIST MODULE* ┿────┐\n\n";
  for (let i of nono) {
    teks += `│𓆩  ${i[0]}: ${i[1]}\n`;
  }
  teks += `\n*🍃 Total ada : ${listmodule.length}*`;
  teks += `\n└─────━┿`;
  m.reply(teks);
};

handler.help = ["npmlist"];
handler.tags = ["tools"];
handler.command = /^(listnpm|npmlist)$/i;
handler.owner = true;

module.exports = handler;