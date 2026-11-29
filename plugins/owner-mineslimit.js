let handler = async (m, { conn, args }) => {
  if (!args[0]) {
    throw 'Masukkan nomor atau tag user dan jumlah limit yang ingin dikurangi. Contoh: .minlimit @user 5 atau .minlimit 6285167985153 5'
  }

  conn.chatRead(m.chat)
  conn.sendMessage(m.chat, {
    react: {
      text: '🕒',
      key: m.key,
    }
  })

  let mentionedJid = m.mentionedJid[0]
  let targetNumber = args[0]
  let pointsToMin = parseInt(args[1])

  if (!pointsToMin && args.length > 1) {
    pointsToMin = parseInt(args[1])
  } else if (!pointsToMin) {
    pointsToMin = parseInt(args[0])
    targetNumber = null
  }

  if (isNaN(pointsToMin) || pointsToMin < 1) {
    throw 'Jumlah limit yang dikurangi harus berupa angka positif. Contoh: .minlimit @user 5'
  }

  let users = global.db.data.users
  let targetJid = mentionedJid

  if (!targetJid && targetNumber) {
    if (targetNumber.includes('@')) {
      targetJid = targetNumber
    } else {
      targetJid = targetNumber.replace(/[^0-9]/g, '') + '@s.whatsapp.net'
    }
  }

  if (!targetJid) {
    throw 'Tag user atau masukkan nomor yang ingin dikurangi limitnya. Contoh: .minlimit @user 5'
  }

  if (!users[targetJid]) {
    throw 'User tidak ditemukan di database'
  }

  if (users[targetJid].limit < pointsToMin) {
    throw `Limit user hanya ${users[targetJid].limit}, tidak bisa dikurangi ${pointsToMin}`
  }

  users[targetJid].limit -= pointsToMin

  let remainingLimit = users[targetJid].limit

  conn.reply(m.chat, `Berhasil mengurangi ${pointsToMin} limit untuk @${targetJid.split('@')[0]}\nSisa limit sekarang: ${remainingLimit}`, m, {
    mentions: [targetJid]
  })
}

handler.help = ['minlimit @user <jumlah>', 'minlimit <nomor> <jumlah>']
handler.tags = ['owner']
handler.command = /^(minlimit|kuranglimit)$/i
handler.owner = true

module.exports = handler