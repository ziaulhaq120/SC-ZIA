let handler = async (m, { conn, participants }) => {
    // Memastikan hanya bisa digunakan di dalam grup
    if (!m.isGroup) return m.reply('❌ Perintah ini hanya bisa digunakan di dalam grup!');

    // Memilih target secara acak dari anggota grup
    let target = participants[Math.floor(Math.random() * participants.length)];
    let mention = `@${target.id.split('@')[0]}`;

    // Pesan yang akan dikirim
    let message = `${mention} dia gay 🤭`;

    // Mengirim pesan dengan mention
    await conn.sendMessage(m.chat, { 
        text: message, 
        mentions: [target.id] 
    });
};

handler.help = ['guy'];
handler.command = /^(guy)$/i;
handler.tags = ['fun'];
handler.group = true;

module.exports = handler;