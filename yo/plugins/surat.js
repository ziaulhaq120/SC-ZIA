const fs = require('fs')
const fetch = require('node-fetch')

let handler = async (m, { conn, args, text, usedPrefix, command }) => {
  let pilih = args[0]?.toLowerCase()
  
  // Daftar surat Al-Qur'an 30 juz
  let suratList = [
    { number: 1, name: "Al-Fatihah", arabic: "الفاتحة", ayahs: 7, juz: 1 },
    { number: 2, name: "Al-Baqarah", arabic: "البقرة", ayahs: 286, juz: "1-3" },
    { number: 3, name: "Ali 'Imran", arabic: "آل عمران", ayahs: 200, juz: "3-4" },
    { number: 4, name: "An-Nisa'", arabic: "النساء", ayahs: 176, juz: "4-6" },
    { number: 5, name: "Al-Ma'idah", arabic: "المائدة", ayahs: 120, juz: "6-7" },
    { number: 6, name: "Al-An'am", arabic: "الأنعام", ayahs: 165, juz: "7-8" },
    { number: 7, name: "Al-A'raf", arabic: "الأعراف", ayahs: 206, juz: "8-9" },
    { number: 8, name: "Al-Anfal", arabic: "الأنفال", ayahs: 75, juz: "9-10" },
    { number: 9, name: "At-Taubah", arabic: "التوبة", ayahs: 129, juz: "10-11" },
    { number: 10, name: "Yunus", arabic: "يونس", ayahs: 109, juz: 11 },
    { number: 11, name: "Hud", arabic: "هود", ayahs: 123, juz: 12 },
    { number: 12, name: "Yusuf", arabic: "يوسف", ayahs: 111, juz: "12-13" },
    { number: 13, name: "Ar-Ra'd", arabic: "الرعد", ayahs: 43, juz: 13 },
    { number: 14, name: "Ibrahim", arabic: "إبراهيم", ayahs: 52, juz: 13 },
    { number: 15, name: "Al-Hijr", arabic: "الحجر", ayahs: 99, juz: 14 },
    { number: 16, name: "An-Nahl", arabic: "النحل", ayahs: 128, juz: 14 },
    { number: 17, name: "Al-Isra'", arabic: "الإسراء", ayahs: 111, juz: 15 },
    { number: 18, name: "Al-Kahf", arabic: "الكهف", ayahs: 110, juz: "15-16" },
    { number: 19, name: "Maryam", arabic: "مريم", ayahs: 98, juz: 16 },
    { number: 20, name: "Ta Ha", arabic: "طه", ayahs: 135, juz: 16 },
    { number: 21, name: "Al-Anbiya'", arabic: "الأنبياء", ayahs: 112, juz: 17 },
    { number: 22, name: "Al-Hajj", arabic: "الحج", ayahs: 78, juz: 17 },
    { number: 23, name: "Al-Mu'minun", arabic: "المؤمنون", ayahs: 118, juz: 18 },
    { number: 24, name: "An-Nur", arabic: "النور", ayahs: 64, juz: 18 },
    { number: 25, name: "Al-Furqan", arabic: "الفرقان", ayahs: 77, juz: 19 },
    { number: 26, name: "Asy-Syu'ara'", arabic: "الشعراء", ayahs: 227, juz: 19 },
    { number: 27, name: "An-Naml", arabic: "النمل", ayahs: 93, juz: "19-20" },
    { number: 28, name: "Al-Qasas", arabic: "القصص", ayahs: 88, juz: 20 },
    { number: 29, name: "Al-'Ankabut", arabic: "العنكبوت", ayahs: 69, juz: "20-21" },
    { number: 30, name: "Ar-Rum", arabic: "الروم", ayahs: 60, juz: 21 },
    { number: 31, name: "Luqman", arabic: "لقمان", ayahs: 34, juz: 21 },
    { number: 32, name: "As-Sajdah", arabic: "السجدة", ayahs: 30, juz: 21 },
    { number: 33, name: "Al-Ahzab", arabic: "الأحزاب", ayahs: 73, juz: "21-22" },
    { number: 34, name: "Saba'", arabic: "سبإ", ayahs: 54, juz: 22 },
    { number: 35, name: "Fatir", arabic: "فاطر", ayahs: 45, juz: 22 },
    { number: 36, name: "Yasin", arabic: "يس", ayahs: 83, juz: "22-23" },
    { number: 37, name: "As-Saffat", arabic: "الصافات", ayahs: 182, juz: 23 },
    { number: 38, name: "Sad", arabic: "ص", ayahs: 88, juz: 23 },
    { number: 39, name: "Az-Zumar", arabic: "الزمر", ayahs: 75, juz: "23-24" },
    { number: 40, name: "Ghafir", arabic: "غافر", ayahs: 85, juz: 24 },
    { number: 41, name: "Fussilat", arabic: "فصلت", ayahs: 54, juz: "24-25" },
    { number: 42, name: "Asy-Syura", arabic: "الشورى", ayahs: 53, juz: 25 },
    { number: 43, name: "Az-Zukhruf", arabic: "الزخرف", ayahs: 89, juz: 25 },
    { number: 44, name: "Ad-Dukhan", arabic: "الدخان", ayahs: 59, juz: 25 },
    { number: 45, name: "Al-Jasiyah", arabic: "الجاثية", ayahs: 37, juz: 25 },
    { number: 46, name: "Al-Ahqaf", arabic: "الأحقاف", ayahs: 35, juz: 26 },
    { number: 47, name: "Muhammad", arabic: "محمد", ayahs: 38, juz: 26 },
    { number: 48, name: "Al-Fath", arabic: "الفتح", ayahs: 29, juz: 26 },
    { number: 49, name: "Al-Hujurat", arabic: "الحجرات", ayahs: 18, juz: 26 },
    { number: 50, name: "Qaf", arabic: "ق", ayahs: 45, juz: 26 },
    { number: 51, name: "Az-Zariyat", arabic: "الذاريات", ayahs: 60, juz: "26-27" },
    { number: 52, name: "At-Tur", arabic: "الطور", ayahs: 49, juz: 27 },
    { number: 53, name: "An-Najm", arabic: "النجم", ayahs: 62, juz: 27 },
    { number: 54, name: "Al-Qamar", arabic: "القمر", ayahs: 55, juz: 27 },
    { number: 55, name: "Ar-Rahman", arabic: "الرحمن", ayahs: 78, juz: 27 },
    { number: 56, name: "Al-Waqi'ah", arabic: "الواقعة", ayahs: 96, juz: 27 },
    { number: 57, name: "Al-Hadid", arabic: "الحديد", ayahs: 29, juz: 27 },
    { number: 58, name: "Al-Mujadilah", arabic: "المجادلة", ayahs: 22, juz: 28 },
    { number: 59, name: "Al-Hasyr", arabic: "الحشر", ayahs: 24, juz: 28 },
    { number: 60, name: "Al-Mumtahanah", arabic: "الممتحنة", ayahs: 13, juz: 28 },
    { number: 61, name: "As-Saff", arabic: "الصف", ayahs: 14, juz: 28 },
    { number: 62, name: "Al-Jumu'ah", arabic: "الجمعة", ayahs: 11, juz: 28 },
    { number: 63, name: "Al-Munafiqun", arabic: "المنافقون", ayahs: 11, juz: 28 },
    { number: 64, name: "At-Taghabun", arabic: "التغابن", ayahs: 18, juz: 28 },
    { number: 65, name: "At-Talaq", arabic: "الطلاق", ayahs: 12, juz: 28 },
    { number: 66, name: "At-Tahrim", arabic: "التحريم", ayahs: 12, juz: 28 },
    { number: 67, name: "Al-Mulk", arabic: "الملك", ayahs: 30, juz: 29 },
    { number: 68, name: "Al-Qalam", arabic: "القلم", ayahs: 52, juz: 29 },
    { number: 69, name: "Al-Haqqah", arabic: "الحاقة", ayahs: 52, juz: 29 },
    { number: 70, name: "Al-Ma'arij", arabic: "المعارج", ayahs: 44, juz: 29 },
    { number: 71, name: "Nuh", arabic: "نوح", ayahs: 28, juz: 29 },
    { number: 72, name: "Al-Jinn", arabic: "الجن", ayahs: 28, juz: 29 },
    { number: 73, name: "Al-Muzzammil", arabic: "المزمل", ayahs: 20, juz: 29 },
    { number: 74, name: "Al-Muddassir", arabic: "المدثر", ayahs: 56, juz: 29 },
    { number: 75, name: "Al-Qiyamah", arabic: "القيامة", ayahs: 40, juz: 29 },
    { number: 76, name: "Al-Insan", arabic: "الانسان", ayahs: 31, juz: 29 },
    { number: 77, name: "Al-Mursalat", arabic: "المرسلات", ayahs: 50, juz: 29 },
    { number: 78, name: "An-Naba'", arabic: "النبإ", ayahs: 40, juz: 30 },
    { number: 79, name: "An-Nazi'at", arabic: "النازعات", ayahs: 46, juz: 30 },
    { number: 80, name: "'Abasa", arabic: "عبس", ayahs: 42, juz: 30 },
    { number: 81, name: "At-Takwir", arabic: "التكوير", ayahs: 29, juz: 30 },
    { number: 82, name: "Al-Infitar", arabic: "الإنفطار", ayahs: 19, juz: 30 },
    { number: 83, name: "Al-Mutaffifin", arabic: "المطففين", ayahs: 36, juz: 30 },
    { number: 84, name: "Al-Inshiqaq", arabic: "الإنشقاق", ayahs: 25, juz: 30 },
    { number: 85, name: "Al-Buruj", arabic: "البروج", ayahs: 22, juz: 30 },
    { number: 86, name: "At-Tariq", arabic: "الطارق", ayahs: 17, juz: 30 },
    { number: 87, name: "Al-A'la", arabic: "الأعلى", ayahs: 19, juz: 30 },
    { number: 88, name: "Al-Ghashiyah", arabic: "الغاشية", ayahs: 26, juz: 30 },
    { number: 89, name: "Al-Fajr", arabic: "الفجر", ayahs: 30, juz: 30 },
    { number: 90, name: "Al-Balad", arabic: "البلد", ayahs: 20, juz: 30 },
    { number: 91, name: "Ash-Shams", arabic: "الشمس", ayahs: 15, juz: 30 },
    { number: 92, name: "Al-Layl", arabic: "الليل", ayahs: 21, juz: 30 },
    { number: 93, name: "Ad-Duha", arabic: "الضحى", ayahs: 11, juz: 30 },
    { number: 94, name: "Ash-Sharh", arabic: "الشرح", ayahs: 8, juz: 30 },
    { number: 95, name: "At-Tin", arabic: "التين", ayahs: 8, juz: 30 },
    { number: 96, name: "Al-'Alaq", arabic: "العلق", ayahs: 19, juz: 30 },
    { number: 97, name: "Al-Qadr", arabic: "القدر", ayahs: 5, juz: 30 },
    { number: 98, name: "Al-Bayyinah", arabic: "البينة", ayahs: 8, juz: 30 },
    { number: 99, name: "Az-Zalzalah", arabic: "الزلزلة", ayahs: 8, juz: 30 },
    { number: 100, name: "Al-'Adiyat", arabic: "العاديات", ayahs: 11, juz: 30 },
    { number: 101, name: "Al-Qari'ah", arabic: "القارعة", ayahs: 11, juz: 30 },
    { number: 102, name: "At-Takathur", arabic: "التكاثر", ayahs: 8, juz: 30 },
    { number: 103, name: "Al-'Asr", arabic: "العصر", ayahs: 3, juz: 30 },
    { number: 104, name: "Al-Humazah", arabic: "الهمزة", ayahs: 9, juz: 30 },
    { number: 105, name: "Al-Fil", arabic: "الفيل", ayahs: 5, juz: 30 },
    { number: 106, name: "Quraish", arabic: "قريش", ayahs: 4, juz: 30 },
    { number: 107, name: "Al-Ma'un", arabic: "الماعون", ayahs: 7, juz: 30 },
    { number: 108, name: "Al-Kauthar", arabic: "الكوثر", ayahs: 3, juz: 30 },
    { number: 109, name: "Al-Kafirun", arabic: "الكافرون", ayahs: 6, juz: 30 },
    { number: 110, name: "An-Nasr", arabic: "النصر", ayahs: 3, juz: 30 },
    { number: 111, name: "Al-Lahab", arabic: "اللهب", ayahs: 5, juz: 30 },
    { number: 112, name: "Al-Ikhlas", arabic: "الإخلاص", ayahs: 4, juz: 30 },
    { number: 113, name: "Al-Falaq", arabic: "الفلق", ayahs: 5, juz: 30 },
    { number: 114, name: "An-Nas", arabic: "الناس", ayahs: 6, juz: 30 }
  ]

  // Jika tidak ada argumen, tampilkan daftar surat
  if (!pilih) {
    let listSurat = '📖 *Daftar Surat Al-Qur\'an 30 Juz*\n\n'
    listSurat += 'Ketik *' + usedPrefix + command + ' [nomor]* untuk mendengarkan audio\n'
    listSurat += 'Contoh: *' + usedPrefix + command + ' 1* (untuk Al-Fatihah)\n\n'
    
    // Tampilkan per juz
    let currentJuz = 1
    for (let i = 0; i < suratList.length; i++) {
      if (i === 0 || suratList[i].juz !== suratList[i-1].juz) {
        listSurat += `\n*Juz ${suratList[i].juz}*\n`
      }
      listSurat += `  ${suratList[i].number}. ${suratList[i].arabic} - ${suratList[i].name} (${suratList[i].ayahs} ayat)\n`
    }
    
    listSurat += '\n━━━━━━━━━━━━━━━━━━━━\n'
    listSurat += '📍 *Total: 114 surat*\n'
    
    return conn.sendMessage(m.chat, { text: listSurat }, { quoted: m })
  }

  // Cari surat berdasarkan nomor
  let suratDipilih = suratList.find(s => s.number == pilih)
  
  if (!suratDipilih) {
    return conn.sendMessage(m.chat, { 
      text: `❌ Surat nomor *${pilih}* tidak ditemukan!\nKetik *${usedPrefix + command}* untuk melihat daftar surat.` 
    }, { quoted: m })
  }

  conn.sendMessage(m.chat, { react: { text: '🕒', key: m.key } })

  try {
    // Sumber audio alternatif yang lebih stabil
    let audioSources = [
      // Sumber 1: CDN Islam (Mishary Alafasy)
      { 
        name: "Mishary Alafasy", 
        url: `https://server8.mp3quran.net/afs/${suratDipilih.number.toString().padStart(3, '0')}.mp3`
      },
      // Sumber 2: EveryAyah (Mishary Alafasy)
      { 
        name: "Mishary Alafasy", 
        url: `https://everyayah.com/data/Alafasy_64kbps/${suratDipilih.number.toString().padStart(3, '0')}.mp3`
      },
      // Sumber 3: EveryAyah (Abdul Basit)
      { 
        name: "Abdul Basit", 
        url: `https://everyayah.com/data/Abdul_Basit_Murattal_64kbps/${suratDipilih.number.toString().padStart(3, '0')}.mp3`
      },
      // Sumber 4: Quranicaudio (Mishary Alafasy)
      { 
        name: "Mishary Alafasy", 
        url: `https://download.quranicaudio.com/quran/mishaari_raashid_al_3afaasee/${suratDipilih.number.toString().padStart(3, '0')}.mp3`
      }
    ]
    
    let audioBuffer = null
    let qariTerpilih = ""
    let durasiDetik = 0
    
    // Coba download dari setiap sumber sampai berhasil
    for (let source of audioSources) {
      try {
        console.log(`Mencoba ${source.name} untuk surat ${suratDipilih.number}...`)
        
        let audioRes = await fetch(source.url, { 
          timeout: 30000,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        })
        
        if (audioRes.ok) {
          audioBuffer = await audioRes.buffer()
          qariTerpilih = source.name
          
          // Perkiraan durasi berdasarkan ukuran file (asumsi 64kbps)
          let ukuranMB = (audioBuffer.length / (1024 * 1024)).toFixed(2)
          durasiDetik = Math.round((audioBuffer.length * 8) / (64 * 1024))
          let durasiMenit = Math.floor(durasiDetik / 60)
          let sisaDetik = durasiDetik % 60
          
          console.log(`✅ Berhasil dari ${source.name} | Ukuran: ${ukuranMB}MB | Durasi: ${durasiMenit}:${sisaDetik.toString().padStart(2, '0')}`)
          
          // Verifikasi bahwa audio tidak terlalu pendek
          if (suratDipilih.ayahs > 1 && durasiDetik < 30) {
            console.log(`⚠️ Audio terlalu pendek (${durasiDetik} detik), mencoba sumber lain...`)
            continue
          }
          
          break
        } else {
          console.log(`❌ Gagal dari ${source.name}: HTTP ${audioRes.status}`)
        }
      } catch (e) {
        console.log(`❌ Gagal dari ${source.name}: ${e.message}`)
        continue
      }
    }

    if (!audioBuffer) {
      throw new Error('Gagal mengunduh audio dari semua sumber')
    }

    // Hitung durasi dan ukuran
    let ukuranMB = (audioBuffer.length / (1024 * 1024)).toFixed(2)
    let durasiMenit = Math.floor(durasiDetik / 60)
    let sisaDetik = durasiDetik % 60
    let durasiStr = durasiDetik > 0 ? `${durasiMenit}:${sisaDetik.toString().padStart(2, '0')}` : "~"

    // FILTER UKURAN FILE: Jika > 50MB kirim sebagai dokumen, jika <= 50MB kirim sebagai audio biasa
    if (ukuranMB > 50) {
      // Kirim sebagai dokumen karena terlalu besar untuk audio preview
      await conn.sendMessage(m.chat, {
        document: audioBuffer,
        mimetype: 'audio/mpeg',
        fileName: `${suratDipilih.number}_${suratDipilih.name}.mp3`,
        caption: `📖 *${suratDipilih.arabic} - ${suratDipilih.name}*\n\n`
          + `○ *Ukuran* : ${ukuranMB} MB (melebihi 50MB)\n`
          + `○ *Juz* : ${suratDipilih.juz}\n`
          + `○ *Ayat* : ${suratDipilih.ayahs}\n\n`
          + `⚠️ File terlalu besar untuk diputar langsung, dikirim sebagai dokumen.`
      }, { quoted: m })
    } else {
      // Kirim sebagai audio biasa (bisa diputar di WA)
      await conn.sendMessage(m.chat, {
        audio: audioBuffer,
        mimetype: 'audio/mpeg',
        fileName: `${suratDipilih.number}_${suratDipilih.name}.mp3`,
        contextInfo: {
          externalAdReply: {
            title: `${suratDipilih.arabic} - ${suratDipilih.name}`,
            body: `Juz ${suratDipilih.juz} • ${suratDipilih.ayahs} Ayat • ${durasiStr} • ${ukuranMB}MB`,
            thumbnailUrl: 'https://telegra.ph/file/c1e45131e3702d2150d2f.jpg',
            sourceUrl: 'https://quran.com/' + suratDipilih.number,
            mediaType: 1,
            renderLargerThumbnail: true
          }
        }
      }, { quoted: m })
    }

    conn.sendMessage(m.chat, { 
      react: { text: '✅', key: m.key } 
    })

  } catch (e) {
    console.error(e)
    
    // Coba kirim link alternative
    let linkAlternatif = `https://quran.com/${suratDipilih.number}`
    
    conn.sendMessage(m.chat, { 
      text: `❌ Gagal mengirim audio surat *${suratDipilih.name}*\n\nSilakan dengarkan langsung di link berikut:\n${linkAlternatif}` 
    }, { quoted: m })
    
    conn.sendMessage(m.chat, { 
      react: { text: '❌', key: m.key } 
    })
  }
}

handler.help = ['surat [nomor]', 'quran [nomor]', 'surah [nomor]']
handler.tags = ['quran']
handler.command = /^(surat|quran|surah)$/i

handler.limit = true
handler.register = true

module.exports = handler