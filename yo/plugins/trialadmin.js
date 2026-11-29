let handler = async (m, { text, conn, isOwner, isAdmin, args, command }) => {
    if (m.isBaileys) return;
    
    if (!(isAdmin || isOwner)) {
        global.dfail('admin', m, conn);
        throw false;
    }

    let ownerGroup = m.chat.split`-`[0] + "@s.whatsapp.net";
    let users = [];
    
    // Parsing waktu dari input
    let timeInput = text ? text.split('|')[1] || text.split(' ').slice(1).join(' ') : null;
    let timeMs = 0;
    
    if (timeInput) {
        timeInput = timeInput.trim().toLowerCase();
        
        // Parsing waktu: 5 menit, 10m, 1h, 2d, 30s, dll
        if (timeInput.match(/^(\d+)\s*(menit|min|m)$/)) {
            timeMs = parseInt(timeInput.match(/^(\d+)/)[1]) * 60 * 1000;
        } else if (timeInput.match(/^(\d+)\s*(detik|sec|s|second)$/)) {
            timeMs = parseInt(timeInput.match(/^(\d+)/)[1]) * 1000;
        } else if (timeInput.match(/^(\d+)\s*(jam|h|hour)$/)) {
            timeMs = parseInt(timeInput.match(/^(\d+)/)[1]) * 60 * 60 * 1000;
        } else if (timeInput.match(/^(\d+)\s*(hari|d|day)$/)) {
            timeMs = parseInt(timeInput.match(/^(\d+)/)[1]) * 24 * 60 * 60 * 1000;
        } else if (timeInput.match(/^(\d+)\s*$/)) {
            // Jika hanya angka, anggap sebagai menit
            timeMs = parseInt(timeInput) * 60 * 1000;
        } else {
            // Default jika format tidak dikenali: 1 menit
            timeMs = 60000;
        }
    } else {
        // Default waktu jika tidak ada spesifikasi
        timeMs = 60000; // 1 menit
    }

    if (m.quoted) {
        if (m.quoted.sender === ownerGroup || m.quoted.sender === conn.user.jid) return;
        users = [m.quoted.sender];
    } else if (m.mentionedJid && m.mentionedJid.length > 0) {
        users = m.mentionedJid;
    } else if (args[0]) {
        throw 'Tag atau reply user yang ingin diberikan trial admin! Contoh: .trialadmin @user 5m';
    } else {
        throw 'Tag atau reply user yang ingin diberikan trial admin! Contoh: .trialadmin @user 5m';
    }

    users = users.filter(u => !(u == ownerGroup || u.includes(conn.user.jid)));

    if (users.length === 0) return m.reply('Tidak ada user valid yang bisa diberikan trial admin!');

    for (let user of users) {
        if (user.endsWith("@s.whatsapp.net")) {
            try {
                // Promote user
                await conn.groupParticipantsUpdate(m.chat, [user], "promote");
                
                // Kirim pesan konfirmasi
                const durationText = formatDuration(timeMs);
                await m.reply(`✅ @${user.split('@')[0]} diberikan trial admin selama ${durationText}!`, null, {
                    mentions: [user]
                });
                
                // Set timer untuk demote
                setTimeout(async () => {
                    try {
                        await conn.groupParticipantsUpdate(m.chat, [user], "demote");
                        await conn.sendMessage(m.chat, {
                            text: `⏰ Trial admin untuk @${user.split('@')[0]} telah berakhir!`,
                            mentions: [user]
                        });
                    } catch (err) {
                        console.error('Error saat demote:', err);
                    }
                }, timeMs);
                
            } catch (e) {
                console.error(e);
                await m.reply(`❌ Gagal memberikan trial admin ke @${user.split('@')[0]}!`, null, {
                    mentions: [user]
                });
            }
        }
    }
};

// Fungsi untuk format durasi
function formatDuration(ms) {
    const seconds = Math.floor((ms / 1000) % 60);
    const minutes = Math.floor((ms / (1000 * 60)) % 60);
    const hours = Math.floor((ms / (1000 * 60 * 60)) % 24);
    const days = Math.floor(ms / (1000 * 60 * 60 * 24));
    
    let result = [];
    if (days > 0) result.push(`${days} hari`);
    if (hours > 0) result.push(`${hours} jam`);
    if (minutes > 0) result.push(`${minutes} menit`);
    if (seconds > 0) result.push(`${seconds} detik`);
    
    return result.join(' ') || '0 detik';
}

handler.help = ['trialadmin @user waktu'];
handler.tags = ['group', 'owner'];
handler.command = /^(trialadmin|trial)$/i;
handler.group = true;
handler.botAdmin = true;
handler.admin = true;
handler.owner = false;

module.exports = handler;