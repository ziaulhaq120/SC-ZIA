const fs = require('fs').promises;
const path = require('path');
const os = require('os');

let handler = async (m, { conn, usedPrefix, command }) => {
    try {
        // Cek apakah ada dokumen yang direply
        if (!m.quoted) {
            return m.reply(`❌ *Format salah!*\n\n📌 *Cara penggunaan:*\nReply dokumen dengan caption ${usedPrefix}${command}\n\n📁 *Format didukung:* TXT, JSON, MD, JS, HTML, CSS, LOG\n📏 *Max size:* 15MB`);
        }

        let q = m.quoted;
        let mime = q.mimetype || '';
        let fileName = q.fileName || 'document.txt';
        
        // Cek apakah ini file teks
        const textExtensions = ['.txt', '.json', '.md', '.js', '.html', '.css', '.log', '.py', '.java', '.cpp', '.c', '.php', '.xml', '.csv'];
        const fileExt = path.extname(fileName).toLowerCase();
        
        let isTextFile = false;
        
        // Cek berdasarkan mime type
        if (mime.includes('text/') || mime.includes('application/json') || mime.includes('application/javascript')) {
            isTextFile = true;
        }
        // Cek berdasarkan extension
        else if (textExtensions.includes(fileExt)) {
            isTextFile = true;
        }
        // Cek berdasarkan nama file (fallback)
        else if (!mime && textExtensions.some(ext => fileName.toLowerCase().endsWith(ext))) {
            isTextFile = true;
        }
        
        if (!isTextFile) {
            return m.reply(`❌ *Bukan file teks!*\n\nFile: ${fileName}\nMime: ${mime || 'unknown'}\n\n✅ *Format didukung:*\n${textExtensions.join(', ')}`);
        }

        // Kirim status
        await m.reply(`📄 *Membaca dokumen...*\n\n📁 File: ${fileName}\n🔍 Mendownload...\n⏱️ Mohon tunggu...`);

        // Download dokumen
        let buffer;
        try {
            buffer = await q.download();
            if (!buffer || buffer.length === 0) {
                throw new Error('Buffer kosong');
            }
        } catch (e) {
            throw new Error(`Gagal download: ${e.message}`);
        }

        // Cek ukuran
        const sizeMB = buffer.length / (1024 * 1024);
        if (sizeMB > 15) {
            return m.reply(`❌ *File terlalu besar!*\n\nUkuran: ${sizeMB.toFixed(2)}MB\nMaksimal: 15MB`);
        }

        // Coba decode sebagai UTF-8
        let content;
        try {
            content = buffer.toString('utf8');
        } catch {
            // Coba decode lain
            try {
                content = buffer.toString('latin1');
            } catch {
                try {
                    content = buffer.toString('ascii');
                } catch {
                    return m.reply('❌ *Gagal membaca file!*\nFile mungkin binary atau encoding tidak dikenal.');
                }
            }
        }

        // Bersihkan konten
        content = content.trim();
        
        if (!content) {
            return m.reply('📭 *File kosong!*\nTidak ada teks yang bisa dibaca.');
        }

        // Hitung statistik
        const lines = content.split('\n').length;
        const words = content.split(/\s+/).filter(w => w.length > 0).length;
        const chars = content.length;
        const sizeKB = (buffer.length / 1024).toFixed(2);

        // Tampilkan preview (1000 karakter pertama)
        const preview = content.length > 1000 ? content.substring(0, 1000) + '...' : content;
        
        const previewMessage = 
            `📄 *PREVIEW DOKUMEN*\n\n` +
            `📁 *Nama:* ${fileName}\n` +
            `📊 *Ukuran:* ${sizeKB} KB\n` +
            `📈 *Statistik:*\n` +
            `   ├ Baris: ${lines}\n` +
            `   ├ Kata: ${words}\n` +
            `   └ Karakter: ${chars}\n\n` +
            `📝 *Preview (${Math.min(1000, content.length)}/${chars} karakter):*\n` +
            `\`\`\`\n${preview}\n\`\`\`\n\n` +
            `📤 *Mengirim file lengkap...*`;

        await m.reply(previewMessage);

        // Kirim file lengkap sebagai dokumen
        await conn.sendMessage(m.chat, {
            document: buffer,
            fileName: `full_${fileName}`,
            mimetype: 'text/plain',
            caption: `📄 *FILE LENGKAP*\n\n` +
                     `📁 ${fileName}\n` +
                     `📊 ${sizeKB} KB\n` +
                     `📈 ${lines} baris, ${words} kata\n` +
                     `🕒 ${new Date().toLocaleTimeString()}`
        }, { quoted: m });

        // Juga tampilkan di chat jika tidak terlalu panjang (max 5000 karakter)
        if (content.length <= 5000) {
            await m.reply(`📄 *ISI LENGKAP:*\n\`\`\`\n${content}\n\`\`\``);
        } else {
            await m.reply(`✅ *File lengkap sudah dikirim!*\n\nKonten terlalu panjang (${chars} karakter) untuk ditampilkan di chat.\n📁 Lihat file dokumen di atas untuk konten lengkap.`);
        }

    } catch (error) {
        console.error('DOCUMENT Error:', error);
        await m.reply(`❌ *Error:* ${error.message}\n\nPastikan file adalah teks dan ukuran < 15MB.`);
    }
};

handler.help = ['document'];
handler.tags = ['tools'];
handler.command = /^(doc|document|read|baca|readdoc|text)$/i;
handler.limit = true;
handler.media = true;

module.exports = handler;