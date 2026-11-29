const fs = require('fs');
const fetch = require('node-fetch');
const uploadFile = require('../lib/uploadFile');

const handler = async (m, { conn }) => {
    conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });

    let who = m.mentionedJid && m.mentionedJid[0]
        ? m.mentionedJid[0]
        : m.fromMe
            ? conn.user.jid
            : m.sender;

    let pp;
    try {
        pp = await conn.profilePictureUrl(who);
    } catch (e) {
        pp = 'https://telegra.ph/file/36f1622f882d9b2599d1e.jpg'; // fallback default
    }

    const name = await conn.getName(who);
    const q = m.quoted ? m.quoted : m;
    const mime = (q.msg || q).mimetype || '';
    if (!mime) return m.reply('❌ Tidak ada media ditemukan!');

    const media = await q.download();
    
    // Upload semua jenis media menggunakan uploadFile
    const link = await uploadFile(media);

    // kirim ke ID Channel
    await conn.sendFile(global.idch, link, null, '', m);
    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

    m.reply('✅ *DONE!*\n\n📝 *Catatan:* Jika media tidak terkirim, kemungkinan kamu belum admin atau ID channel salah.');
};

handler.help = ['upch'];
handler.tags = ['tools'];
handler.command = /^upch$/i;
handler.rowner = true;

module.exports = handler;