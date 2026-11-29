const { MessageType } = require('@adiwajshing/baileys').default;

let handler = async (m, { conn, text, usedPrefix }) => {
  function no(number){
    return number.replace(/\s/g, '').replace(/([@+-])/g, '');
  }
  
  if (!text) {
    return conn.reply(m.chat, `*『 G A G A L 』*\n\n${usedPrefix}unprem @tag/nomor\n\n*Example:* ${usedPrefix}unprem 6285764068784`, m);
  }

  // Ambil nomor dari tag atau input
  let who = m.mentionedJid && m.mentionedJid[0] ? m.mentionedJid[0] : text ? no(text) + "@s.whatsapp.net" : '';
  
  if (!who) return conn.reply(m.chat, 'Format salah! Gunakan tag atau nomor', m);
  
  // Cek apakah user ada di database
  if (!global.db.data.users[who]) {
    return conn.reply(m.chat, `User @${who.split('@')[0]} tidak ditemukan di database atau belum pernah daftar.`, m, { contextInfo: { mentionedJid: [who] } });
  }

  // Hapus premium
  global.db.data.users[who].premium = false;
  global.db.data.users[who].premiumDate = 0;
  global.db.data.users[who].premiumTime = 0;
  global.db.data.users[who].expired = 0;
  
  conn.reply(m.chat, `*✅ Berhasil menghapus akses premium*\nUntuk: @${who.split('@')[0]}`, m, { contextInfo: { mentionedJid: [who] } });
};

handler.help = ['unprem @user', 'delprem @user'];
handler.tags = ['owner'];
handler.command = /^(unprem|delprem)$/i;
handler.owner = true;
handler.fail = null;

module.exports = handler;