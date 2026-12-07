/**
 * © Kureza MD — Hitoshi MD V1
 * Created by Kureza
 */

/*
 * Alight Motion Premium (.am, .alight)
 */

const axios = require('axios');

function normalizeId(val) {
    if (!val) return '';
    if (Array.isArray(val)) val = val[0];
    if (typeof val === 'object') val = val.jid || val.id || val.number || '';
    const raw = String(val).trim();
    if (!raw) return '';
    if (raw.includes('@lid')) {
        const lid = raw.split('@')[0].replace(/\D/g, '');
        return lid ? `${lid}@lid` : '';
    }
    const num = raw.split('@')[0].replace(/\D/g, '');
    return num ? (num.startsWith('0') ? '62' + num.slice(1) : num) : '';
}

function checkIsCreator(m, ctx = {}) {
    if (ctx.isCreator || ctx.isROwner || ctx.isOwner) return true;
    if (m && m.fromMe) return true;
    const senderNum = normalizeId(m?.sender || m?.participant || m?.key?.participant);
    if (!senderNum) return false;
    const owners = Array.isArray(global.owner)
        ? global.owner.map((item) => normalizeId(Array.isArray(item) ? item[0] : item)).filter(Boolean)
        : [];
    return owners.includes(senderNum);
}

let handler = async (m, context = {}) => {
    const conn = context.conn || context.shorekeeper || this;
    const text = context.text || '';
    const command = context.command || 'am';
    const isPremium = Boolean(context.isPremium);
    const isCreator = checkIsCreator(m, context);
    const checkLimit = context.checkLimit;
    const addLimit = context.addLimit;
    const checkResellerAccess = context.checkResellerAccess;
    const prefix = context.prefix || context.usedPrefix || '.';

    const reply = async (msgText) => {
        if (typeof context.Reply === 'function') return context.Reply(msgText);
        if (typeof m.reply === 'function') return m.reply(msgText);
        if (conn && typeof conn.sendMessage === 'function') {
            return conn.sendMessage(m.chat, { text: String(msgText) }, { quoted: m });
        }
    };

    const react = async (emoji) => {
        if (conn && typeof conn.sendMessage === 'function' && m?.key) {
            try {
                await conn.sendMessage(m.chat, { react: { text: emoji, key: m.key } });
            } catch {}
        }
    };

    const isResellerUser =
        (typeof checkResellerAccess === 'function' && checkResellerAccess(m.sender)) ||
        (typeof global.isResellerAM === 'function' && global.isResellerAM(m.sender));

    if (!isCreator && !isResellerUser && !isPremium) {
        return reply(
`\`⌜ ᴀᴋsᴇs ᴅɪᴛᴏʟᴀᴋ ⌟\`
> ◦ ᴀᴋsᴇs : *Khusus Reseller / Premium*
> ◦ ᴘᴇsᴀɴ : *Fitur ini khusus untuk Reseller, Premium & Owner!*
> ◦ ɪɴғᴏ : *Silakan hubungi Owner untuk mendaftar sebagai Reseller.*`
        );
    }

    if (typeof checkLimit === 'function' && checkLimit(m.sender, isPremium, isCreator)) {
        return reply(global.mess?.limit || '❌ Limit harian kamu habis!');
    }

    const args = text ? String(text).trim().split(/\s+/) : [];
    const subCmd = args[0]?.toLowerCase();

    if (!subCmd) {
        return reply(
`📱 *ALIGHT MOTION PREMIUM*
> ◦ ᴄʀᴇᴀᴛᴏʀ : *Kureza*
> ◦ ᴀᴋsᴇs : *Reseller / Premium / Owner*

*Cara Penggunaan:*
▸ *${prefix + command} send <email>*
   → Kirim link magic login ke email
   
▸ *${prefix + command} verif <link>*
▸ *${prefix + command} verif <email> <link>*
   → Verifikasi & aktifkan VIP Pro (1 Tahun)

▸ *${prefix + command} bulk <jumlah>*
   → Generate akun massal (.txt dokumen)

*Contoh:*
${prefix + command} send user@gmail.com
${prefix + command} verif https://alightcreative.com/auth/...`
        );
    }

    const apiKey = global.apikeydiezy || global.apikeyalip || "alipaiapikeybaru";
    const baseUrl = (global.apidiezy || "https://api-diezy.clutch.ai.id").replace(/\/$/, "");

    if (subCmd === 'send') {
        const email = (args[1] || '').trim().toLowerCase();
        if (!email || !email.includes('@') || !email.includes('.')) {
            return reply(`❌ Masukkan email yang valid!\nContoh: *${prefix + command} send user@gmail.com*`);
        }

        global.ampremSessions = global.ampremSessions || {};
        global.ampremSessions[m.sender] = email;
        global.ampremEmail = email;

        await reply(global.mess?.wait || '⏳ Sedang mengirim magic link...');
        await react('⏳');

        try {
            const apiUrl = `${baseUrl}/apkprem/alightmotion/send-link?apikey=${encodeURIComponent(apiKey)}&email=${encodeURIComponent(email)}`;
            const res = await axios.get(apiUrl, { timeout: 45000, validateStatus: () => true });

            if (res.data && res.data.status === true) {
                await react('📧');
                if (typeof addLimit === 'function') addLimit(m.sender, isPremium, isCreator);

                return reply(
`\`⌜ ᴀʟɪɢʜᴛ ᴍᴏᴛɪᴏɴ ⌟\`
> ◦ sᴛᴀᴛᴜs : *Magic Link Terkirim 📧*
> ◦ ᴇᴍᴀɪʟ : *${email}*

\`⌜ ʟᴀɴɢᴋᴀʜ sᴇʟᴀɴᴊᴜᴛɴʏᴀ ⌟\`
> ◦ 1. Buka email (cek Inbox / Spam)
> ◦ 2. Copy tautan dari Alight Creative
> ◦ 3. Ketik: *${prefix + command} verif <link>*`
                );
            } else {
                await react('❌');
                return reply(`❌ Gagal: ${res.data?.message || 'Gagal mengirim email'}`);
            }
        } catch (e) {
            await react('❌');
            return reply(`❌ Error: ${e.response?.data?.message || e.message}`);
        }
    }

    if (subCmd === 'verif' || subCmd === 'verify') {
        let emailTarget = '';
        let linkTarget = '';

        if (args.length >= 3 && args[1].includes('@')) {
            emailTarget = args[1].toLowerCase();
            linkTarget = args.slice(2).join(' ').trim();
        } else {
            linkTarget = args.slice(1).join(' ').trim();
            emailTarget = global.ampremSessions?.[m.sender] || global.ampremEmail || '';
        }

        function unwrapAlightLink(urlStr) {
            if (!urlStr) return '';
            let link = String(urlStr).trim();
            try {
                if (link.includes('firebaseapp.com') && link.includes('link=')) {
                    const u = new URL(link);
                    const inner = u.searchParams.get('link');
                    if (inner) link = inner;
                }
            } catch (e) {}
            return link;
        }

        linkTarget = unwrapAlightLink(linkTarget);

        if (!linkTarget || !/^https?:\/\//i.test(linkTarget)) {
            return reply(`❌ Masukkan link verifikasi yang valid!\nContoh: *${prefix + command} verif https://alightcreative.com/auth/...*`);
        }

        if (!emailTarget) {
            return reply(`❌ Email tidak ditemukan! Silakan kirim dulu: *${prefix + command} send <email>*\nAtau gunakan: *${prefix + command} verif <email> <link>*`);
        }

        await reply(global.mess?.wait || '⏳ Sedang memverifikasi link...');
        await react('⏳');

        try {
            const apiUrl = `${baseUrl}/apkprem/alightmotion/verify?apikey=${encodeURIComponent(apiKey)}&email=${encodeURIComponent(emailTarget)}&magicLink=${encodeURIComponent(linkTarget)}`;
            const res = await axios.get(apiUrl, { timeout: 90000, validateStatus: () => true });
            const data = res.data;

            if (data && (data.status === true || data.data?.status === 'ACTIVE')) {
                await react('✅');
                if (typeof addLimit === 'function') addLimit(m.sender, isPremium, isCreator);

                if (global.ampremSessions) delete global.ampremSessions[m.sender];

                return reply(
`\`⌜ ᴀʟɪɢʜᴛ ᴍᴏᴛɪᴏɴ ᴘʀᴇᴍɪᴜᴍ ⌟\`
> ◦ ᴄʀᴇᴀᴛᴏʀ : *Kureza*
> ◦ sᴛᴀᴛᴜs : *✅ Berhasil Diaktifkan*
> ◦ ᴇᴍᴀɪʟ : *${emailTarget}*
> ◦ ᴍᴇᴍʙᴇʀsʜɪᴘ : *Alight Motion VIP Pro (1 Tahun)*

🎉 Akun Alight Motion Anda telah aktif Pro 1 Tahun tanpa watermark!`
                );
            } else {
                await react('❌');
                return reply(`❌ Verifikasi gagal: ${data?.message || 'Link tidak valid atau kadaluwarsa'}`);
            }
        } catch (e) {
            await react('❌');
            return reply(`❌ Error: ${e.response?.data?.message || e.message}`);
        }
    }

    if (subCmd === 'bulk') {
        const count = Math.max(1, Math.min(parseInt(args[1] || '5', 10), 25));
        await reply(global.mess?.wait || '⏳ Sedang memproses bulk akun Alight Motion...');
        await react('⏳');

        try {
            const apiUrl = `${baseUrl}/apkprem/alightmotion/bulk?apikey=${encodeURIComponent(apiKey)}&count=${count}`;
            const res = await axios.get(apiUrl, { timeout: 180000 });
            const data = res.data;

            if (!data || data.status !== true || !Array.isArray(data.results)) {
                await react('❌');
                return reply(`❌ Gagal: ${data?.error || 'Gagal generate bulk'}`);
            }

            const successList = data.results.filter(r => r.status);
            if (!successList.length) {
                await react('❌');
                return reply('❌ Semua pembuatan akun gagal, silakan coba lagi.');
            }

            let fileText = `==================================================\n` +
                           `           ALIGHT MOTION PRO (BULK)\n` +
                           `               Creator: Kureza\n` +
                           `==================================================\n` +
                           `Total Akun  : ${successList.length} Akun\n` +
                           `Waktu Buat  : ${new Date().toLocaleString('id-ID')}\n` +
                           `Plan        : Alight Motion VIP Pro (1 Tahun)\n` +
                           `==================================================\n\n`;

            successList.forEach((acc, i) => {
                fileText += `[AKUN ${i + 1}]\n` +
                            `Email       : ${acc.email}\n` +
                            `Inbox Login : ${acc.inbox}\n` +
                            `Masa Aktif  : 1 Tahun\n` +
                            `--------------------------------------------------\n\n`;
            });

            const caption = `\`⌜ ʙᴜʟᴋ ᴀʟɪɢʜᴛ ᴍᴏᴛɪᴏɴ ⌟\`\n` +
                            `> ◦ ᴄʀᴇᴀᴛᴏʀ : *Kureza*\n` +
                            `> ◦ sᴛᴀᴛᴜs : *✅ Berhasil (${successList.length}/${count})*\n` +
                            `> ◦ ᴘʟᴀɴ : *Alight Motion Pro 1 Tahun*\n\n` +
                            `📄 File .txt berisi seluruh akun telah dilampirkan di atas!`;

            await react('✅');
            if (typeof addLimit === 'function') addLimit(m.sender, isPremium, isCreator);

            if (conn && typeof conn.sendMessage === 'function') {
                return await conn.sendMessage(m.chat, {
                    document: Buffer.from(fileText, 'utf-8'),
                    fileName: `AlightMotion_Bulk_${successList.length}_Akun.txt`,
                    mimetype: 'text/plain',
                    caption: caption
                }, { quoted: m });
            }
            return reply(caption);
        } catch (e) {
            await react('❌');
            return reply(`❌ Error: ${e.response?.data?.message || e.message}`);
        }
    }

    return reply(`❌ Sub-command tidak dikenal. Gunakan:\n• *${prefix + command} send <email>*\n• *${prefix + command} verif <link>*\n• *${prefix + command} bulk <jumlah>*`);
};

handler.command = ["am", "alight"];
handler.help = ["am send <email>", "am verif <link>", "am bulk <jumlah>"];
handler.tags = ["premium"];
handler.limit = true;

module.exports = handler;