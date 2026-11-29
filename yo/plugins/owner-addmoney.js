let handler = async (m, { conn, text }) => {
  // Pastikan ada input
  if (!text && !m.quoted) {
    throw 'Masukkan jumlah money yang ingin ditambahkan pada pengguna.\nContoh: .addmoney @user 10 atau reply chat target dengan .addmoney 10';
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
    throw 'Tag pengguna atau reply chat target yang ingin ditambahkan moneynya.\nContoh: .addmoney @user 10 atau reply chat target dengan .addmoney 10';
  }

  // Ambil jumlah money
  let pointsToAdd;
  if (m.quoted && !text.includes(' ')) {
    // Reply + hanya angka: .addmoney 10
    pointsToAdd = parseInt(text);
  } else {
    // Mention + angka: .addmoney @user 10
    pointsToAdd = parseInt(text.split(' ')[1]);
  }

  if (isNaN(pointsToAdd)) {
    throw 'Jumlah money yang dimasukkan harus berupa angka.\nContoh: .addmoney @user 10 atau reply chat target dengan .addmoney 10';
  }

  // Inisialisasi user di database jika belum ada
  let users = global.db.data.users;
  if (!users[mentionedJid]) {
    users[mentionedJid] = {
      money: 0,
      exp: 0,
      lastclaim: 0
    };
  }

  // Tambahkan money
  users[mentionedJid].money += pointsToAdd;

  // Kirim reply sukses
  conn.reply(
    m.chat,
    `✅ Berhasil menambahkan ${pointsToAdd} money untuk @${mentionedJid.split('@')[0]}.`,
    m,
    { mentions: [mentionedJid] }
  );
};

handler.help = ['addmoney @user <jumlah money>'];
handler.tags = ['xp'];
handler.command = /^addmoney$/i;
handler.owner = true;

module.exports = handler;