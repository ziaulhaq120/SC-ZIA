const fs = require("fs");
const path = require("path");
const file = path.join(__dirname, "../database.json");

// Load database
let db = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : { antispam: {}, banned: [] };

// Nomor owner
const ownerNumbers = ["6281376872631@s.whatsapp.net"];

module.exports = async function spamHandler(m, conn) {
  if (!m || !m.sender || m.isBaileys || m.key.remoteJid === 'status@broadcast') return;

  const sender = m.sender;
  const jid = m.chat;
  const isGroup = m.isGroup;

  if (!isGroup) return; // hanya aktif di grup
  if (ownerNumbers.includes(sender)) return; // owner tidak dikenai aturan spam

  // Reset pelanggaran jika minta maaf
  if (/^astaghfirullah$/i.test(m.body)) {
    if (db.antispam[sender]) {
      db.antispam[sender] = 0;
      await conn.sendMessage(jid, {
        text: `✅ Maafmu diterima, pelanggaran kamu sudah dihapus.`,
        mentions: [sender]
      }, { quoted: m });
    }
    fs.writeFileSync(file, JSON.stringify(db, null, 2));
    return;
  }

  // Hitung pelanggaran
  db.antispam[sender] = db.antispam[sender] || 0;
  db.antispam[sender]++;

  // Tidak ada notifikasi di spam ke-1 dan ke-2

  if (db.antispam[sender] >= 3) {
    if (!db.banned.includes(sender)) db.banned.push(sender);

    await conn.sendMessage(jid, {
      text: `🚫 @${sender.split("@")[0]} melakukan spam berulang.\nTelah diblokir dan dikeluarkan dari grup.`,
      mentions: [sender]
    }, { quoted: m });

    try {
      await conn.groupParticipantsUpdate(jid, [sender], "remove");
    } catch (e) {
      console.error("❌ Gagal mengeluarkan member:", e);
    }

    try {
      await conn.updateBlockStatus(sender, "block");
    } catch (e) {
      console.error("❌ Gagal memblokir:", e);
    }

    db.antispam[sender] = 0;
  }

  fs.writeFileSync(file, JSON.stringify(db, null, 2));
};