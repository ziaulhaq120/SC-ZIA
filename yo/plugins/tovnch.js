const handler = async (m, { conn, usedPrefix, command, text }) => {
    if (!m.quoted || m.quoted.mtype !== 'audioMessage') {
        return m.reply(`[❗] Reply audio dengan command *${usedPrefix + command} <nama>*`);
    }

    try {
        await conn.sendMessage(m.chat, { react: { text: '⏱️', key: m.key } });

        let tujuan = text || 'TanpaNama';
        let audioBuffer = await m.quoted.download();

        await conn.sendMessage(`${global.idch}`, {
            audio: audioBuffer,
            mimetype: "audio/mpeg",
            ptt: true,
            contextInfo: {
                isForwarded: true,
                mentionedJid: [m.sender],
                businessMessageForwardInfo: {
                    businessOwnerJid: "17066043972@s.whatsapp.net"
                },
                forwardedNewsletterMessageInfo: {
                    newsletterName: `${tujuan}`,
                    newsletterJid: `${global.idch}`
                }
            }
        }, { quoted: m });

        await m.reply(`✅ *Berhasil!*\nAudio dikirim ke channel dengan watermark: *${tujuan}*`);
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

    } catch (err) {
        console.error(err);
        await m.reply('❌ *Gagal mengirim audio:* ' + err.message);
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
    }
};

handler.help = ['tovnsaluran <nama>'];
handler.command = /^(tovnsaluran|tovnch)$/i;
handler.tags = ['tools'];

module.exports = handler;