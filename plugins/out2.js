let handler = async (m, { conn, args, command, usedPrefix }) => {
    try {
        let groupId = args[0]?.trim();
        
        // Tidak bisa keluar langsung dari group, harus pakai ID/link
        if (m.isGroup && !groupId) {
            return m.reply(
                `❌ Untuk keluar dari group, gunakan ID atau link group!\n\n` +
                `📌 Contoh penggunaan:\n` +
                `${usedPrefix + command} 123456789@g.us\n` +
                `${usedPrefix + command} https://chat.whatsapp.com/ABC123def456\n\n` +
                `💡 *Cara dapat ID group:*\n` +
                `1. Ketik *.getid* di group yang ingin dituju\n` +
                `2. Copy ID group yang muncul\n` +
                `3. Gunakan perintah ini dengan ID tersebut`
            );
        }
        
        // Harus ada argumen group ID/link
        if (!groupId) {
            return m.reply(
                `❌ Masukkan ID group atau link group!\n\n` +
                `📌 Contoh penggunaan:\n` +
                `${usedPrefix + command} 123456789@g.us\n` +
                `${usedPrefix + command} https://chat.whatsapp.com/ABC123def456\n\n` +
                `💡 *Cara dapat ID group:*\n` +
                `1. Ketik *.getid* di group yang ingin dituju\n` +
                `2. Copy ID group yang muncul\n` +
                `3. Gunakan perintah ini dengan ID tersebut`
            );
        }

        // Jika input adalah link WhatsApp group
        if (groupId.includes('chat.whatsapp.com/')) {
            // Extract invite code dari link
            const inviteCode = groupId.split('/').pop();
            try {
                // Dapatkan info group dari invite code
                const groupInfo = await conn.groupGetInviteInfo(inviteCode);
                groupId = groupInfo.id;
            } catch (error) {
                return m.reply('❌ Link group tidak valid atau expired!');
            }
        }

        // Validasi format ID group
        if (!groupId.endsWith('@g.us')) {
            groupId += '@g.us';
        }

        await m.reply(`🚪 Bot akan keluar dari group...\n\n📱 *Group ID:* ${groupId}`);

        // Cek apakah bot ada di group tersebut
        try {
            const groupMetadata = await conn.groupMetadata(groupId);
            await sleep(1000);
            await conn.groupLeave(groupId);
            await m.reply(`✅ Bot berhasil keluar dari group!\n\n📛 *Nama Group:* ${groupMetadata.subject}\n🆔 *ID Group:* ${groupId}`);
        } catch (error) {
            if (error.message.includes('not in group')) {
                await m.reply('❌ Bot tidak berada dalam group tersebut!');
            } else {
                await m.reply('❌ Gagal keluar dari group! Pastikan ID group valid.');
            }
        }

    } catch (error) {
        console.error('Out2 Error:', error);
        await m.reply('❌ Terjadi kesalahan! Pastikan ID/link group valid.');
    }
}

handler.help = ['out2 <group_id/link>'];
handler.tags = ['group'];
handler.command = /^(out2|leave2)$/i;
handler.owner = true;

module.exports = handler;

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}