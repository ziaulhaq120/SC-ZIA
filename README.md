# ZIA-MD

Bot WhatsApp multi-device berbasis Node.js & Baileys yang dikembangkan dan dikelola oleh **zia** (versi `0.0.1`).

## Fitur & Spesifikasi Utama
- **LID Resolver Terbaru** — Penanganan ID pengguna (LID/JID) yang stabil dan akurat
- **Baileys Multi-Device** — Menggunakan library [@adiwajshing/baileys](https://github.com/adiwajshing/Baileys)
- **Login Pairing Code** — Koneksi langsung menggunakan nomor telepon tanpa perlu scan QR Code
- **Node.js v20+** — Dioptimalkan untuk runtime Node.js versi 20 ke atas
- **Dukungan Media Lengkap** — Mendukung pemrosesan gambar, video, audio, dan stiker menggunakan `ffmpeg`, `imagemagick`, dan `webp`

## Instalasi & Menjalankan Bot
Pastikan sistem (VPS/Linux/Windows) sudah terpasang **Git**, **Node.js v20+**, **FFmpeg**, **ImageMagick**, dan **WebP**.

```bash
git clone https://github.com/ziaulhaq120/SC-ZIA.git
cd ZIA-MD
npm install
node index.js
```

### Opsi Argumen CLI
Jalankan `node index.js [opsi]` sesuai kebutuhan:
- `--pconly` — Bot hanya merespons di private chat
- `--gconly` — Bot hanya merespons di dalam grup
- `--swonly` — Bot hanya memproses pembaruan status
- `--prefix <karakter>` — Mengatur custom prefix perintah
- `--self` — Mode khusus owner dan bot
- `--public` — Mode publik untuk semua pengguna
- `--autoread` — Otomatis menandai pesan masuk sebagai terbaca
- `--restrict` — Mengaktifkan perintah moderasi grup (`add`, `kick`, dll.)
- `--db <url>` — Menggunakan database eksternal (MongoDB/Cloud)

## Konfigurasi
Sesuaikan pengaturan owner, nomor bot, nama bot, serta API key pada file `config.js` sebelum menjalankan bot.

## Contact Admin
Hubungi admin melalui WhatsApp untuk pertanyaan, bantuan teknis, atau informasi pembaruan script:
- **WhatsApp Admin:** [6285167985153](https://wa.me/6285167985153)

## Donasi & Support
Dukung pengembangan **ZIA-MD** agar terus aktif dan berkembang melalui QRIS di bawah ini:

<p align="center">
  <img src="https://raw.githubusercontent.com/ziaulhaq120/DATABASE/refs/heads/main/donasi/qr_ID1025369267378_03.02.25_173860145_1738601454674.jpeg" alt="QR Donasi ZIA-MD" width="280">
</p>

## Kredit
- **Owner & Developer:** [zia](https://github.com/ziaulhaq120)
