const handler = async (m, { conn, participants }) => {
  try {
    // ambil semua member grup kecuali owner/bot
    const member = participants.filter(p => !p.admin)
    if (member.length === 0) return m.reply('🚫 Tidak ada member biasa di grup ini.')

    // efek loading yang lebih menarik dengan multiple frames
    const loadingFrames = [
      '🔄 Mengumpulkan data kebodohan...',
      '🤔 Menganalisis tingkat ketololan...',
      '📊 Menghitung skor kebodohan...',
      '🔍 Mencari kandidat tertolol...',
      '💭 Mempertimbangkan semua opsi...',
      '🎯 Hampir menemukan yang tertolol...',
      '⚡ Finalisasi hasil...'
    ]
    
    let msg = await conn.sendMessage(m.chat, { 
      text: `*PROSES PENCARIAN YANG TERTOLOL* 🤡\n\n${loadingFrames[0]}` 
    }, { quoted: m })

    // animasi loading yang lebih smooth
    for (let i = 0; i < loadingFrames.length; i++) {
      await new Promise(res => setTimeout(res, 800))
      await conn.sendMessage(m.chat, { 
        text: `*PROSES PENCARIAN YANG TERTOLOL* 🤡\n\n${loadingFrames[i]}`,
        edit: msg.key 
      })
    }

    // delay tambahan untuk suspense
    await new Promise(res => setTimeout(res, 1000))
    
    // pilih member random
    const randomMember = member[Math.floor(Math.random() * member.length)]
    const tag = '@' + randomMember.id.split('@')[0]
    
    // alasan-alasan random yang lucu
    const reasons = [
      'karena chat aneh-aneh terus',
      'karena sering typo parah',
      'karena suka nanya hal yang obvious',
      'karena responnya selalu telat',
      'karena sering kirim meme jelek',
      'karena statusnya selalu dramatis',
      'karaoke di chat terus'
    ]
    
    const randomReason = reasons[Math.floor(Math.random() * reasons.length)]
    
    // tingkat ketololan random
    const tololLevel = Math.floor(Math.random() * 100) + 1
    let levelEmoji = '😐'
    
    if (tololLevel > 80) levelEmoji = '🤯'
    else if (tololLevel > 60) levelEmoji = '😵'
    else if (tololLevel > 40) levelEmoji = '😅'
    else if (tololLevel > 20) levelEmoji = '🙄'

    // hasil akhir yang lebih menarik dengan body lengkap
    const resultMessage = `
🎭 *HASIL PENENTUAN YANG TERTOLOL* 🎭

🤡 *Yang Tertolol:* ${tag}
📊 *Tingkat Ketololan:* ${tololLevel}% ${levelEmoji}
📝 *Alasan:* ${randomReason}

💡 *Saran:* Mungkin perlu minum vitamin otak! 🧠

_*Disclaimer:* Ini hanya bercanda ya, jangan baper! 😂_
    `.trim()

    await conn.sendMessage(m.chat, { 
      text: resultMessage,
      mentions: [randomMember.id]
    }, { quoted: m })

  } catch (e) {
    console.error(e)
    m.reply('🚩 Terjadi kesalahan saat menentukan yang tertolol.')
  }
}

handler.help = ['tertolol']
handler.tags = ['fun']
handler.command = /^(tertolol)$/i
handler.group = true

module.exports = handler