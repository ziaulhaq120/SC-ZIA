const axios = require('axios');

let handler = async (m, { conn, args, text, command }) => {
  if (!text) return m.reply(`Contoh:\n.${command} JAWA BARAT|BANDUNG|1234567890123456|John Doe|Bandung, 01-01-1990|Laki-laki|O|Jl. Contoh No. 123|001/002|Sukajadi|Sukajadi|Islam|Belum Kawin|Pegawai Swasta|WNI|Seumur Hidup|01-01-2023|https://i.pinimg.com/736x/0b/9f/0a/0b9f0a92a598e6c22629004c1027d23f.jpg`);

  try {
    let [
      provinsi, kota, nik, nama, ttl, jenis_kelamin, gol_darah, alamat,
      rtrw, kelurahan, kecamatan, agama, status, pekerjaan,
      kewarganegaraan, masa_berlaku, terbuat, pas_photo
    ] = text.split('|');

    if (!pas_photo) return m.reply('Semua parameter wajib diisi.');

    let url = `https://api.siputzx.my.id/api/m/ektp?provinsi=${encodeURIComponent(provinsi)}&kota=${encodeURIComponent(kota)}&nik=${nik}&nama=${encodeURIComponent(nama)}&ttl=${encodeURIComponent(ttl)}&jenis_kelamin=${encodeURIComponent(jenis_kelamin)}&golongan_darah=${gol_darah}&alamat=${encodeURIComponent(alamat)}&rt/rw=${rtrw}&kel/desa=${encodeURIComponent(kelurahan)}&kecamatan=${encodeURIComponent(kecamatan)}&agama=${encodeURIComponent(agama)}&status=${encodeURIComponent(status)}&pekerjaan=${encodeURIComponent(pekerjaan)}&kewarganegaraan=${encodeURIComponent(kewarganegaraan)}&masa_berlaku=${encodeURIComponent(masa_berlaku)}&terbuat=${encodeURIComponent(terbuat)}&pas_photo=${encodeURIComponent(pas_photo)}`;

    let { data } = await axios.get(url, { responseType: 'arraybuffer' });
    await conn.sendMessage(m.chat, { image: data, caption: 'Berikut e-KTP-nya:' }, { quoted: m });

  } catch (e) {
    console.error(e);
    m.reply('Gagal membuat e-KTP. Pastikan format input benar.');
  }
};

handler.help = ['ektp'].map(v => v + ' <data>');
handler.tags = ['tools'];
handler.command = ['ektp'];

module.exports = handler;