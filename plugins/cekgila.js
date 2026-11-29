const handler = async (m, { conn, text }) => {
  if (!m.isGroup) return m.reply("⚠️ Khusus grup.");

  let target;

  // Cek kalau ada tag
  if (m.mentionedJid && m.mentionedJid.length !== 0) {
    target = m.mentionedJid[0];
  }
  // Cek kalau input nomor manual
  else if (text && text.match(/[0-9]/)) {
    target = text.replace(/[^0-9]/g, '') + "@s.whatsapp.net";
  }
  // Kalau tidak tag dan tidak isi nomor → tolak
  else {
    return m.reply("⚠️ Harus tag orangnya.\nContoh:\n.cekgila @nama\n.cekgila 628xxxxxx");
  }

  // Owner auto waras %
  const owners = (global.owner || []).map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net');
  const persen = owners.includes(target) ? 0 : Math.floor(Math.random() * 100);

  const caption = persen === 0
    ? `😇 *@${target.split('@')[0]}* adalah manusia *PALING WARAS* di grup ini.`
    : `🧠 *CEK KEGILAAN* 🧠\n\n*@${target.split('@')[0]}* memiliki tingkat kegilaan sebesar *${persen}%* 😹`;

  await conn.sendMessage(
    m.chat,
    { text: caption, mentions: [target] },
    { quoted: m }
  );
};

handler.help = ["cekgila"];
handler.tags = ["fun"];
handler.command = /^cekgila$/i;

module.exports = handler;