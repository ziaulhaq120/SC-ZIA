const axios = require('axios');

const handler = async (msg, { command, text }) => {
    // Cek apakah pengguna memasukkan nomor telepon
    if (!text) {
        return msg.reply('Silakan masukkan nomor telepon setelah perintah, contoh: !nomorhoki 6285658939117');
    }

    // Validasi nomor telepon (minimal 10 digit, dimulai dengan 62)
    const phoneNumber = text.trim();
    if (!/^62\d{9,}$/.test(phoneNumber)) {
        return msg.reply('Nomor telepon tidak valid. Pastikan nomor dimulai dengan 62 dan memiliki minimal 10 digit.');
    }

    try {
        // React loading ⌛ saat memproses
        if (msg.react) {
            await msg.react('⌛');
        }

        // Memanggil API nomor hoki
        const response = await axios.get(`https://api.siputzx.my.id/api/primbon/nomorhoki?phoneNumber=${phoneNumber}`);

        // Logging respons API untuk debugging
        console.log('Respons API:', response.data);

        // Cek apakah respons API valid
        if (response.data && response.data.status) {
            const result = response.data.data;

            // Handle jika data tidak ditemukan
            if (!result.angka_hoki || !result.keterangan || !result.saran) {
                return msg.reply(`Nomor telepon ${phoneNumber} tidak ditemukan dalam database.`);
            }

            // Format pesan untuk menampilkan hasil
            const message = `
**Nomor Telepon:** ${phoneNumber}
**Hasil Ramalan:**
- **Angka Hoki:** ${result.angka_hoki}
- **Keterangan:** ${result.keterangan}
- **Saran:** ${result.saran}
            `;

            // Kirim hasil ke pengguna
            await msg.reply(message);
        } else {
            await msg.reply('Tidak dapat memproses permintaan. Respon API tidak valid.');
        }

        // React selesai ✅ setelah menjawab
        if (msg.react) {
            await msg.react('✅');
        }
    } catch (error) {
        console.error('Error saat memanggil API:', error);
        await msg.reply('Terjadi kesalahan saat menghubungi API. Silakan coba lagi nanti.');
    } finally {
        // Menghapus react ⌛ setelah selesai
        if (msg.react) {
            await msg.react('');
        }
    }
};

// Bantuan perintah untuk pengguna
handler.help = ['nomorhoki'];
handler.tags = ['primbon'];
handler.command = /^(nomorhoki|hoki)$/i;

module.exports = handler;