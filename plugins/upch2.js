const fs = require('fs');
const fetch = require('node-fetch');
const uploadFile = require('../lib/uploadFile');

const handler = async (m, { conn }) => {
    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });

    let who = m.mentionedJid && m.mentionedJid[0]
        ? m.mentionedJid[0]
        : m.fromMe
            ? conn.user.jid
            : m.sender;

    let q = m.quoted ? m.quoted : m;
    let mime = (q.msg || q).mimetype || '';
    if (!mime) return m.reply('❌ Tidak ada media ditemukan!');

    // download media dari chat
    let media = await q.download();

    // upload media ke server (link publik)
    const link = await uploadFile(media);

    // ambil buffer dari link untuk dikirim ke chat supaya muncul
    const response = await fetch(link);
    const buffer = Buffer.from(await response.arrayBuffer());

    let type = '';
    if (mime.startsWith('image/')) type = 'image';
    else if (mime.startsWith('video/')) type = 'video';
    else if (mime.startsWith('audio/')) type = 'audio';
    else type = 'document';

    // Kirim ke ID channel
    await conn.sendMessage(global.idch, {
        [type]: type === 'document' ? { url: link } : buffer,
        mimetype: mime,
        fileName: q.filename || 'file',
        caption: `Media dari: @${who.split('@')[0]}`,
        contextInfo: { mentionedJid: [who] }
    });

    // Kirim ke chat pengguna juga supaya tampil langsung
    await conn.sendMessage(m.chat, {
        [type]: type === 'document' ? { url: link } : buffer,
        mimetype: mime,
        fileName: q.filename || 'file',
        caption: `✅ Media berhasil di-upload ke channel!`
    }, { quoted: m });

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
};

handler.help = ['upch'];
handler.tags = ['tools'];
handler.command = /^upch2$/i;
handler.rowner = true;

module.exports = handler;