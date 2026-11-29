const axios = require('axios')

let handler = async (m, { text, conn }) => {
  if (!text) return m.reply('⚠️ Contoh: *.heroml kadita*')

  try {
    const api = `https://api.betabotz.eu.org/api/search/heroml?hero=${encodeURIComponent(text)}&apikey=Btz-pes`
    const { data } = await axios.get(api)
    const res = data.result

    if (!res) return m.reply('⚠️ Hero tidak ditemukan.')

    // === Bagian Statistik ===
    let statsText = ''
    if (res.stats) {
      const s = res.stats
      for (let key in s) {
        const v = s[key]
        statsText += `• *${key}*\n`
        if (v.value) statsText += `  ◽️ Value: ${v.value}\n`
        if (v.level1) statsText += `  ◽️ Lv.1: ${v.level1}\n`
        if (v.level15) statsText += `  ◽️ Lv.15: ${v.level15}\n`
        if (v.growth) statsText += `  ◽️ Growth: ${v.growth}\n`
      }
    }

    // === Bagian Skill ===
    const abilities = res.abilities?.length
      ? res.abilities.map((v, i) => `• *${v.name || '-'}* (${v.type || '-'})\n  _${v.description || '-'}_`).join('\n')
      : '-'

    // === Bagian Ratings ===
    const rating = res.ratings
      ? `Durability: ${res.ratings.durability || '-'} | Offense: ${res.ratings.offense || '-'} | Control: ${res.ratings.controlEffect || '-'} | Difficulty: ${res.ratings.difficulty || '-'}`
      : '-'

    // === Bagian Voice & Relationship ===
    const voice = res.voiceActor?.japanese ? res.voiceActor.japanese : 'Tidak tersedia'
    const relations = res.relationships?.length ? res.relationships.join(', ') : 'Tidak ada'

    // === Caption Utama ===
    const caption = `
🎮 *Mobile Legends Hero Detail*

🧠 *${res.name || '-'}*
📜 *Title:* ${res.title || '-'}
🏅 *Role:* ${res.role || '-'}
💥 *Specialty:* ${res.specialty || '-'}
🗺️ *Lane:* ${res.lane || '-'}
💰 *Harga:* ${res.price || '-'}
🚻 *Gender:* ${res.gender || '-'}
🌍 *Asal:* ${res.origin || '-'}
🔮 *Resource:* ${res.resource || '-'}
⚔️ *Tipe Damage:* ${res.damageType || '-'}
🎯 *Serangan Dasar:* ${res.basicAttack || '-'}
📆 *Rilis:* ${res.releaseDate || '-'}
🔢 *Hero Number:* ${res.heroNumber?.current || '-'}
⬅️ *Sebelumnya:* ${res.heroNumber?.prev || '-'}
➡️ *Selanjutnya:* ${res.heroNumber?.next || '-'}

⭐ *Ratings:*
${rating}

🎙️ *Voice Actor:* ${voice}
🤝 *Hubungan:* ${relations}

📊 *Statistik:*
${statsText || '-'}

🔥 *Kemampuan:*
${abilities}

📖 *Lore:*
${res.lore ? res.lore.slice(0, 1200) + '...' : 'Tidak tersedia'}

🏰 *Kisah Panjang:*
${res.story ? res.story.slice(0, 800) + '...' : 'Tidak tersedia'}
    `.trim()

    await conn.sendMessage(m.chat, {
      image: { url: res.image },
      caption
    }, { quoted: m })

  } catch (err) {
    console.error(err)
    m.reply('❌ Terjadi kesalahan saat mengambil data hero.')
  }
}

handler.help = ['heroml <nama hero>']
handler.tags = ['info']
handler.command = /^heroml$/i

module.exports = handler