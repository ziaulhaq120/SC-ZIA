let handler = async (m, { conn, args }) => {
	let list = Object.entries(global.db.data.users)
	let lim = !args || !args[0] ? 50 : isNumber(args[0]) ? parseInt(args[0]) : 10
	lim = Math.max(1, lim)
	
	let resetCount = 0
	let skipCount = 0
	
	list.map(([user, data]) => {
		if (data.limit < 50) {
			data.limit = lim
			resetCount++
		} else {
			skipCount++
		}
	})
	
	let replyMessage = `*RESET LIMIT MANUAL*\n\n`
	replyMessage += `✅ Limit di bawah 50 berhasil direset menjadi ${lim}\n`
	replyMessage += `✅ User direset (limit < 50): ${resetCount}\n`
	replyMessage += `⏭️ User dilewati (limit >= 50): ${skipCount}\n\n`
	replyMessage += `*Informasi:*\n`
	replyMessage += `• User dengan limit di bawah 50: Direset\n`
	replyMessage += `• User dengan limit 50 ke atas: TIDAK direset`
	
	conn.reply(m.chat, replyMessage, m)
	
	let groupId = '120363355409359253@g.us'
	try {
		let groupNotif = `*RESET LIMIT MANUAL DILAKUKAN OLEH OWNER*\n\n`
		groupNotif += `Waktu: ${new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}\n`
		groupNotif += `Eksekutor: @${m.sender.split('@')[0]}\n\n`
		groupNotif += `Limit direset menjadi: ${lim}\n`
		groupNotif += `User direset (limit < 50): ${resetCount}\n`
		groupNotif += `User dilewati (limit >= 50): ${skipCount}\n\n`
		groupNotif += `*Keterangan:*\n`
		groupNotif += `• Limit di bawah 50: Berhasil direset\n`
		groupNotif += `• Limit 50 ke atas: Tidak direset`
		
		await conn.sendMessage(groupId, {
			text: groupNotif,
			mentions: [m.sender]
		})
	} catch (err) {
		console.error('Gagal kirim notifikasi ke grup:', err)
	}
}

handler.help = ['limit'].map(v => 'reset' + v)
handler.tags = ['owner']
handler.command = /^(resetlimit|risetlimit)$/i

handler.owner = true

module.exports = handler

function isNumber(x = 0) {
  x = parseInt(x)
  return !isNaN(x) && typeof x == 'number'
}