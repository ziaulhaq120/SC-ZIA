let handler = async (m, { conn, args, command }) => {
  if (!args[0]) return m.reply(`Contoh: .${command} dia pakai cheat atau dark system`)

  const alasan = args.join(' ')
  const loadingStages = [
    '[░░░░░░░░░░] 0%',
    '[█░░░░░░░░░] 10%',
    '[██░░░░░░░░] 25%',
    '[████░░░░░░] 40%',
    '[██████░░░░] 60%',
    '[████████░░] 80%',
    '[██████████] 100%\n\n📨 Laporan berhasil dikirim ke server Moonton...'
  ]

  await conn.sendMessage(m.chat, {
    text: `📤 *Mengirim laporan ke Moonton...*\n> Alasan: *${alasan}*`,
  }, { quoted: m })

  for (const stage of loadingStages) {
    await new Promise(resolve => setTimeout(resolve, 1000))
    await conn.sendMessage(m.chat, { text: stage }, { quoted: m })
  }

  // Delay akhir
  await new Promise(resolve => setTimeout(resolve, 2000))

  const responFake = [
    '⚠️ Aktivitas mencurigakan terdeteksi di akun tersebut.',
    '🚨 Sistem keamanan sedang memproses data laporan.',
    '🧾 Laporan sudah dicatat, tinggal tunggu proses lebih lanjut.',
    '🕵️‍♂️ Moonton sedang menyelidiki pengguna tersebut.',
    '🔍 Akun sedang dianalisis oleh sistem keamanan anti-cheat.',
    '❗ Akun kamu telah dibekukan sementara untuk investigasi.',
    '🔒 Akun tersebut telah dibanned selama 30 tahun oleh sistem Moonton.'
  ]

  const finalText = `
✅ *Laporan selesai!*
${responFake[Math.floor(Math.random() * responFake.length)]}
`.trim()

  await conn.sendMessage(m.chat, { text: finalText }, { quoted: m })
}

handler.help = ['lapormontoon <alasan>']
handler.tags = ['fun']
handler.command = /^lapormontoon$/i
handler.register = true

module.exports = handler