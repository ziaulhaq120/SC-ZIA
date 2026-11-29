const handler = async (m, { conn, text }) => {
  if (!m.isGroup) return m.reply("⚠️ Khusus grup.");

  let target;

  // Cek tag
  if (m.mentionedJid && m.mentionedJid.length !== 0) {
    target = m.mentionedJid[0];
  }
  // Cek input nomor
  else if (text && text.match(/[0-9]/)) {
    target = text.replace(/[^0-9]/g, '') + "@s.whatsapp.net";
  }
  // Kalau tidak ada target
  else {
    return m.reply("⚠️ Harus tag orangnya.\nContoh:\n.cektobrut @nama\n.cektobrut 628xxxxxx");
  }

  // Owner auto tidak tobrut (bukan imut)
  const owners = (global.owner || []).map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net');
  const persen = owners.includes(target) ? 0 : Math.floor(Math.random() * 100);

  const caption = persen === 0
    ? `🙂 *@${target.split('@')[0]}* ini *nggak tobrut*, badannya normal biasa aja.`
    : `⚽ *CEK KETOBRUTOAN* ⚽\n\n*@${target.split('@')[0]}* memiliki tingkat *TOBRUT* sebesar *${persen}%*\n\nSemakin tinggi persen → semakin **GEDE BULAT** 😭🔥`;

  await conn.sendMessage(
    m.chat,
    { text: caption, mentions: [target] },
    { quoted: m }
  );
};

handler.help = ["cektobrut"];
handler.tags = ["fun"];
handler.command = /^cektobrut$/i;

module.exports = handler;