let handler = async (m, { conn, text, usedPrefix }) => {
  if (!text && !m.quoted) 
    return conn.reply(m.chat, `Berikan nomor, tag atau reply chat target`, m);

  // Ambil nomor user
  let number;
  if (isNaN(text)) number = text.split`@`[1];
  else number = text;

  // Format number ke JID
  let user = '';
  if (m.quoted?.sender) user = m.quoted.sender;
  else if (m.mentionedJid && m.mentionedJid.length > 0) user = m.mentionedJid[0];
  else if (number) user = number + "@s.whatsapp.net";

  if (!user) return conn.reply(m.chat, "Target tidak ditemukan", m);
  if (user === m.sender) return conn.reply(m.chat, "Tidak bisa berpacaran dengan diri sendiri", m);

  // Inisialisasi database user jika belum ada
  if (!global.db.data.users) global.db.data.users = {};
  if (!global.db.data.users[m.sender]) global.db.data.users[m.sender] = { pasangan: '', exp: 1000 };
  if (!global.db.data.users[user]) global.db.data.users[user] = { pasangan: '', exp: 1000 };

  // Fungsi format angka
  const format = n => {
    const s = String(n), p = s.indexOf(".");
    return s.replace(/\d(?=(?:\d{3})+(?:\.|$))/g, (m, i) => p < 0 || i < p ? `${m},` : m);
  };

  // Cek kalau pengirim sudah punya pasangan
  if (
    global.db.data.users[m.sender].pasangan &&
    global.db.data.users[global.db.data.users[m.sender].pasangan]?.pasangan === m.sender &&
    global.db.data.users[m.sender].pasangan !== user
  ) {
    let denda = Math.ceil(global.db.data.users[m.sender].exp * 0.2);
    global.db.data.users[m.sender].exp -= denda;
    return conn.reply(
      m.chat,
      `Kamu sudah berpacaran dengan @${
        global.db.data.users[m.sender].pasangan.split("@")[0]
      }\nSilahkan putus dulu ${usedPrefix}putus @user\nDenda: ${format(denda)} (20%)`,
      m,
      { contextInfo: { mentionedJid: [user, global.db.data.users[m.sender].pasangan] } }
    );
  }

  // Cek kalau target sudah punya pasangan
  if (global.db.data.users[user].pasangan) {
    let pacar = global.db.data.users[user].pasangan;
    if (global.db.data.users[pacar]?.pasangan === user) {
      let denda = Math.ceil(global.db.data.users[m.sender].exp * 0.1);
      global.db.data.users[m.sender].exp -= denda;
      return conn.reply(
        m.chat,
        `@${
          user.split("@")[0]
        } sudah berpacaran dengan @${
          pacar.split("@")[0]
        }\nCari pasangan lain saja!\nDenda: ${format(denda)} (10%)`,
        m,
        { contextInfo: { mentionedJid: [user, pacar] } }
      );
    }
  }

  // Kalau target ngajak balik (pasangannya sender)
  if (global.db.data.users[user].pasangan === m.sender) {
    global.db.data.users[m.sender].pasangan = user;
    return conn.reply(
      m.chat,
      `Selamat, kalian resmi berpacaran @${
        user.split("@")[0]
      } ❤️`,
      m,
      { contextInfo: { mentionedJid: [user] } }
    );
  }

  // Normal: ajak target berpacaran
  global.db.data.users[m.sender].pasangan = user;
  conn.reply(
    m.chat,
    `Kamu baru saja mengajak @${
      user.split("@")[0]
    } berpacaran\nSilahkan menunggu jawabannya ya!\nKetik ${usedPrefix}terima @user atau ${usedPrefix}tolak @user`,
    m,
    { contextInfo: { mentionedJid: [user] } }
  );
};

handler.help = ["tembak *@tag*"];
handler.tags = ["fun"];
handler.command = /^(tembak)$/i;
handler.group = true;
handler.limit = false;
module.exports = handler;