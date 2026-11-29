const fetch = require('node-fetch');

let handler = async (m, { conn, command }) => {
    let anu = `─────〔 *${command}* 〕─────\n`;

    if (command === 'bucin') {
        const res = await (await fetch(``)).json();
        anu += res.bucin;
    } else if (command === 'katailham') {
        const res = await (await fetch(``)).json();
        anu += res.hasil;
    } else if (command === 'katadilan') {
        const res = await (await fetch(``)).json();
        anu += res.dilan;
    } else if (command === 'fiersa') {
        const res = await (await fetch(``)).json();
        anu += res.fiersa;
    } else if (command === 'fakta') {
        const res = await (await fetch(``)).json();
        anu += res.result;
    } else if (command === 'nyindir') {
        const res = await (await fetch(``)).json();
        anu += res.hasl;
    } else if (command === 'ngawur') {
        const res = await (await fetch(``)).json();
        anu += res.hasl;
    } else if (command === 'jawa') {
        const res = await (await fetch(``)).json();
        anu += res.quotes;
    } else if (command === 'quotes') {
        const res = await (await fetch(``)).json();
        anu += res.quotes;
    } else if (command === 'sunda') {
        const res = await (await fetch(``)).json();
        anu += res.hasl;
    } else if (command === 'batak') {
        const res = await (await fetch(``)).json();
        anu += res.hasl;
    }
    m.reply(anu);
};

handler.help = ['bucin', 'katailham', 'katadilan', 'fiersa', 'fakta', 'nyindir', 'ngawur', 'jawa', 'quotes','sunda','batak'];
handler.tags = ['quotes'];
handler.command = /^(bucin|katailham|katadilan|fiersa|fakta|nyindir|ngawur|jawa|quotes|sunda|batak)$/i;
handler.owner = false;
handler.mods = false;
handler.premium = false;
handler.group = false;
handler.private = false;
handler.register = false;
handler.admin = false;
handler.botAdmin = false;
handler.fail = null;

module.exports = handler;
