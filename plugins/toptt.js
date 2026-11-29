let handler = async (m, { conn, usedPrefix, command }) => {
    if (!m.quoted || m.quoted.mtype !== 'audioMessage') {
        return m.reply(`❌ *Reply audio* yang ingin diubah menjadi PTT dengan perintah: *${usedPrefix + command}*`);
    }
    
    try {
        await conn.sendMessage(m.chat, { react: { text: '⏱️', key: m.key } });
        
        // Download audio
        let audioBuffer = await m.quoted.download();
        
        // Kirim sebagai PTT (Push to Talk)
        await conn.sendMessage(m.chat, {
            audio: audioBuffer,
            mimetype: 'audio/mpeg',
            ptt: true,
            fileName: 'audio_ptt.opus'
        }, { quoted: m });
        
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
        
    } catch (error) {
        console.error(error);
        await m.reply('❌ Gagal mengubah audio menjadi PTT: ' + error.message);
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
    }
};

handler.help = ['toptt'];
handler.command = /^(toptt|ptt|toptt|audioppt)$/i;
handler.tags = ['audio'];
handler.limit = true;

module.exports = handler;