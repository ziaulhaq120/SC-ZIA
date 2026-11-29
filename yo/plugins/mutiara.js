const fs = require('fs')

let handler = async (m, { conn }) => {
  try {
    // Daftar kata-kata mutiara
    const mutiara = [
      "Jangan berharap pada manusia, berharaplah pada Allah. Karena hanya Allah yang dapat memberikan segalanya.",
      "Setiap hari adalah hari baru untuk mendekatkan diri kepada Allah. Jadilah pribadi yang lebih baik dari hari ke hari.",
      "Jangan pernah menyerah dalam menghadapi ujian hidup. Ingatlah, Allah tidak akan memberikan ujian yang melebihi kemampuanmu.",
      "Tersenyumlah, karena senyumanmu adalah sedekah yang paling indah.",
      "Berprasangka baiklah kepada setiap orang, karena Allah Maha Mengetahui apa yang terbaik untuk kita.",
      "Berikutnya jika gagal dalam menggapai impianmu, percayalah bahwa Allah memiliki rencana yang lebih baik.",
      "Jadilah pribadi yang rendah hati dan sangat bersabar. Karena kesabaran adalah kunci dari keberhasilan.",
      "Jaga lisanmu, karena kata-kata adalah amanah. Gunakanlah untuk berbicara yang baik dan berguna bagi orang lain.",
      "Berbuat baiklah tanpa mengharapkan balasan dari manusia. Karena Allah akan memberikan pahala yang berlipat ganda.",
      "Bersyukurlah dalam setiap keadaan, baik suka maupun duka. Karena dalam kesyukuran terdapat kebahagiaan yang hakiki.",
      "Memaafkan adalah tanda kebesaran hati. Jadi, maafkanlah dosa dan kesalahan orang lain, sebagaimana kamu ingin diampuni oleh Allah.",
      "Dalam kepedihan, carilah hikmah. Karena di balik setiap cobaan terdapat berkah yang tersembunyi.",
      "Jangan khawatir dengan rezeki yang kamu terima, karena setiap rezeki adalah takdir dari Allah.",
      "Berbuat baiklah kepada orang lain, meskipun mereka tidak pernah berbuat baik kepadamu.",
      "Jangan takut menghadapi kesulitan, karena setiap kesulitan pasti ada kemudahan.",
      "Berikan senyummu kepada orang lain, karena senyumanmu bisa menjadi sedekah.",
      "Berpikirlah positif dalam setiap situasi, karena pikiran adalah awal dari segala perubahan.",
      "Bergaullah dengan orang yang membawamu dekat pada Allah, karena teman adalah cermin dari dirimu.",
      "Perbaikilah hubunganmu dengan orang tua, karena mereka adalah pintu surga bagimu.",
      "Kekayaan sejati bukanlah harta yang terkumpul, melainkan ketenangan dan kebahagiaan hati."
    ]

    let quote = mutiara[Math.floor(Math.random() * mutiara.length)]

    await conn.sendMessage(m.chat, { 
      text: `🌙 *Kata Mutiara Islami Hari Ini* 🌙\n\n_"${quote}"_\n\n🕌 Semoga bermanfaat dan menenangkan hati.`
    }, { quoted: m })
    
  } catch (e) {
    console.error(e)
    m.reply('Terjadi kesalahan saat mengambil kata mutiara.')
  }
}

handler.help = ['mutiara']
handler.tags = ['quotes', 'islami']
handler.command = /^(mutiara|katamutiara|islami)$/i

module.exports = handler