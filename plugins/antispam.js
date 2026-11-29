const fs = require("fs");
const path = "./database.json";

let db = fs.existsSync(path) ? JSON.parse(fs.readFileSync(path)) : { spam: {} };

function saveDB() {
    fs.writeFileSync(path, JSON.stringify(db, null, 2));
}

// Reset spam setiap pukul 00:00
setInterval(() => {
    db.spam = {};
    saveDB();
    console.log("[ANTI-SPAM] Semua pelanggaran telah direset.");
}, 24 * 60 * 60 * 1000); // 24 jam

let handler = async (m, { conn, isGroup }) => {
    if (!isGroup) return; // Hanya berjalan di grup

    let sender = m.sender;
    let chatId = m.chat;
    
    if (!db.spam[chatId]) db.spam[chatId] = {};
    if (!db.spam[chatId][sender]) db.spam[chatId][sender] = 0;

    // Deteksi spam: jika kirim lebih dari 3 stiker atau spam teks cepat
    if (m.message && (m.message.stickerMessage || m.text.length > 150)) {
        db.spam[chatId][sender] += 1;
        saveDB();

        let warning = db.spam[chatId][sender];

        if (warning >= 3) {
            await conn.groupParticipantsUpdate(chatId, [sender], "remove");
            delete db.spam[chatId][sender]; // Hapus data setelah kick
            saveDB();
            console.log(`[ANTI-SPAM] ${sender} dikeluarkan dari grup ${chatId}`);
        } else {
            await conn.sendMessage(chatId, { text: `🚩 *ANTI-SPAM*\n@${sender.split("@")[0]}, Anda telah mengirim spam! Peringatan ${warning}/3 sebelum dikick.`, mentions: [sender] }, { quoted: m });
        }
    }
};

handler.group = true;
handler.chat = true;

module.exports = handler;