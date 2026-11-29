/* 
Script By Reelly XD
  © YT: 
  © IG: 
Buy Script? 
  © WA: +62 857-0436-85323
  © TELE: t.me/rely_xd
  © Github: github.com/ReellyXD
*/

const { MessageType } = require('@adiwajshing/baileys');

let handler = async (m, { conn, text }) => {
  if (!text) {
    throw 'Masukkan jumlah limit yang ingin ditambahkan pada pengguna. Contoh: .addlimit @user 10 atau .addlimit 6285167985153 100';
  }
    
  conn.chatRead(m.chat)
  conn.sendMessage(m.chat, {
    react: {
      text: '🕒',
      key: m.key,
    }
  })

  let mentionedJid = m.mentionedJid[0];
  let targetNumber = text.split(' ')[0];
  let pointsToAdd = parseInt(text.split(' ')[1]);
  
  if (!pointsToAdd && text.split(' ').length > 1) {
    pointsToAdd = parseInt(text.split(' ')[1]);
  } else if (!pointsToAdd) {
    pointsToAdd = parseInt(text.split(' ')[0]);
    targetNumber = null;
  }
  
  if (isNaN(pointsToAdd)) {
    throw 'Jumlah limit yang dimasukkan harus berupa angka. Contoh: .addlimit @user 10 atau .addlimit 6285167985153 100';
  }

  let users = global.db.data.users;
  let targetJid = mentionedJid;
  
  if (!targetJid && targetNumber) {
    if (targetNumber.includes('@')) {
      targetJid = targetNumber;
    } else {
      targetJid = targetNumber.replace(/[^0-9]/g, '') + '@s.whatsapp.net';
    }
  }
  
  if (!targetJid) {
    throw 'Tag pengguna atau masukkan nomor yang ingin ditambahkan limitnya. Contoh: .addlimit @user 10 atau .addlimit 6285167985153 100';
  }

  if (!users[targetJid]) {
    users[targetJid] = {
      limit: 0,
      exp: 0,
      lastclaim: 0
    };
  }

  users[targetJid].limit += pointsToAdd;

  conn.reply(m.chat, `Berhasil menambahkan ${pointsToAdd} limit untuk @${targetJid.split('@')[0]}.`, m, {
    mentions: [targetJid]
  });
};

handler.help = ['addlimit @user <jumlah limit>', 'addlimit <nomor> <jumlah limit>'];
handler.tags = ['xp'];
handler.command = /^addlimit$/i;
handler.owner = true;

module.exports = handler;