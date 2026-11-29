let handler = async (m, { conn, text }) => {
  // Pastikan ada input
  if (!text && !m.quoted) {
    throw 'Masukkan jumlah XP yang ingin ditambahkan pada pengguna.\nContoh: .addxp @user 10 atau reply chat target dengan .addxp 10';
  }

  // Tandai chat sudah dibaca
  conn.chatRead(m.chat);

  // React sementara sebagai feedback
  conn.sendMessage(m.chat, {
    react: {
      text: '⚡',
      key: m.key,
    }
  });

  // Ambil target JID: mention pertama atau reply
  let mentionedJid = (m.mentionedJid && m.mentionedJid[0]) || (m.quoted && m.quoted.sender);
  if (!mentionedJid) {
    throw 'Tag pengguna atau reply chat target yang ingin ditambahkan XP-nya.\nContoh: .addxp @user 10 atau reply chat target dengan .addxp 10';
  }

  // Ambil jumlah XP
  let xpToAdd;
  if (m.quoted && !text.includes(' ')) {
    // Reply + hanya angka: .addxp 10
    xpToAdd = parseInt(text);
  } else {
    // Mention + angka: .addxp @user 10
    xpToAdd = parseInt(text.split(' ')[1]);
  }

  if (isNaN(xpToAdd)) {
    throw 'Jumlah XP yang dimasukkan harus berupa angka.\nContoh: .addxp @user 10 atau reply chat target dengan .addxp 10';
  }

  // Inisialisasi user di database jika belum ada
  let users = global.db.data.users;
  if (!users[mentionedJid]) {
    users[mentionedJid] = {
      exp: 0,
      lastclaim: 0
    };
  }

  // Tambahkan XP
  users[mentionedJid].exp += xpToAdd;

  // Kirim reply sukses
  conn.reply(
    m.chat,
    `✅ Berhasil menambahkan ${xpToAdd} XP untuk @${mentionedJid.split('@')[0]}.`,
    m,
    { mentions: [mentionedJid] }
  );
};

handler.help = ['addxp @user <jumlah xp>'];
handler.tags = ['xp'];
handler.command = /^addxp$/i;
handler.owner = true;

module.exports = handler;