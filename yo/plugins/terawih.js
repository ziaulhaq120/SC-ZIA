const moment = require('moment-timezone');

const timeZone = 'Asia/Jakarta';
const defaultCloseTime = '20:00'; // Default tutup 20:00 WIB
const defaultOpenTime = '21:00';  // Default buka 21:00 WIB

let handler = async (m, { conn, command, args, isOwner, isAdmin }) => {
    if (!m.isGroup) return m.reply('❌ Perintah ini hanya bisa digunakan di grup!');
    if (!(isAdmin || isOwner)) return m.reply('❌ Perintah ini hanya bisa digunakan oleh admin grup!');

    let chat = global.db.data.chats[m.chat] || {};

    if (command === 'terawih' && args[0] === 'on') {
        if (args.length < 2) return m.reply('⚠️ Format salah! Gunakan:\n`.terawih on <jam:menit_tutup> <jam:menit_buka>`\nContoh: `.terawih on 20:30 21:15`');

        let closeTime = args[1];
        let openTime = args[2];

        if (!/^\d{1,2}:\d{2}$/.test(closeTime) || !/^\d{1,2}:\d{2}$/.test(openTime)) {
            return m.reply('⚠️ Format waktu salah! Gunakan format HH:MM, contoh: 20:30 atau 21:15.');
        }

        chat.terawih = { closeTime, openTime, groupStatus: 'opened', manual: true };
        global.db.data.chats[m.chat] = chat;

        return m.reply(`✅ *Mode Terawih Diaktifkan!*\n🕰️ *Grup akan ditutup pukul ${closeTime} WIB*\n🔓 *Grup akan dibuka pukul ${openTime} WIB*`);
    } 
    
    if (command === 'terawih' && args[0] === 'off') {
        if (!chat.terawih) return m.reply('⚠️ Mode Terawih belum diaktifkan!');
        
        delete chat.terawih;
        global.db.data.chats[m.chat] = chat;

        return m.reply('❌ *Mode Terawih Dinonaktifkan.* Sekarang bot akan kembali ke mode otomatis.');
    }
};

handler.command = /^terawih$/i;
handler.help = ['terawih on <jam:menit_tutup> <jam:menit_buka>', 'terawih off'];
handler.tags = ['group'];
handler.admin = true;
handler.group = true;

module.exports = handler;

// **FUNGSI CEK TERAWIH TANPA NODE-SCHEDULE**
const checkTerawihStatus = async () => {
    if (!global.conn) return console.log('[ERROR] Bot belum terkoneksi.');

    const currentTime = moment().tz(timeZone).format('HH:mm');

    for (const chatId in global.db.data.chats) {
        const chat = global.db.data.chats[chatId];
        if (!chat || !chat.isGroup || !chat.terawih) continue;

        let closeTime = chat.terawih.manual ? chat.terawih.closeTime : defaultCloseTime;
        let openTime = chat.terawih.manual ? chat.terawih.openTime : defaultOpenTime;
        let groupStatus = chat.terawih.groupStatus || 'opened';

        try {
            // **Peringatan 5 menit sebelum grup ditutup**
            let closeWarningTime = moment(closeTime, 'HH:mm').subtract(5, 'minutes').format('HH:mm');
            let openWarningTime = moment(openTime, 'HH:mm').subtract(5, 'minutes').format('HH:mm');

            if (currentTime === closeWarningTime && groupStatus === 'opened') {
                await global.conn.sendMessage(chatId, { text: `⚠️ *5 menit lagi grup akan ditutup!*` });
                chat.terawih.groupStatus = 'warning_close';
                global.db.data.chats[chatId] = chat;
            }

            if (currentTime === openWarningTime && groupStatus === 'closed') {
                await global.conn.sendMessage(chatId, { text: `⚠️ *5 menit lagi grup akan dibuka!*` });
                chat.terawih.groupStatus = 'warning_open';
                global.db.data.chats[chatId] = chat;
            }

            // **Tutup grup saat waktu tiba**
            if (currentTime === closeTime && groupStatus !== 'closed') {
                await global.conn.groupSettingUpdate(chatId, 'announcement');
                await global.conn.sendMessage(chatId, { text: `🔒 *Grup Ditutup untuk Sholat Tarawih*\nSilakan fokus beribadah. Grup akan dibuka kembali pukul ${openTime} WIB.` });
                chat.terawih.groupStatus = 'closed';
                global.db.data.chats[chatId] = chat;
            }

            // **Buka grup saat waktu tiba**
            if (currentTime === openTime && groupStatus !== 'opened') {
                await global.conn.groupSettingUpdate(chatId, 'not_announcement');
                await global.conn.sendMessage(chatId, { text: `🔓 *Grup Dibuka Kembali Setelah Sholat Tarawih*\nSilakan lanjutkan aktivitas seperti biasa!` });
                chat.terawih.groupStatus = 'opened';
                global.db.data.chats[chatId] = chat;
            }
        } catch (err) {
            console.error(`[ERROR] Gagal mengubah status grup ${chatId}:`, err);
        }
    }
};

// **JALANKAN PENGECEKAN SETIAP 1 MENIT**
setInterval(checkTerawihStatus, 60000);