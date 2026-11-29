const handler = async (m, { conn, text }) => {
  if (!m.isGroup) return m.reply("⚠️ Khusus di grup.");

  let target;

  // Ambil target dari tag atau input nomor
  if (m.mentionedJid && m.mentionedJid.length !== 0) {
    target = m.mentionedJid[0];
  } else if (text && /\d/.test(text)) {
    target = text.replace(/[^0-9]/g, '') + "@s.whatsapp.net";
  } else {
    return m.reply("⚠️ Tag orangnya dulu.\n\nContoh:\n.cekiq @nama\n.cekiq 628xxxx");
  }

  // Format list Owner
  const owners = (global.owner || []).map(v => 
    v.replace(/[^0-9]/g, '') + "@s.whatsapp.net"
  );

  // Hitung IQ
  let iq = owners.includes(target) ? 200 : Math.floor(Math.random() * 101); // Owner 200%, lain 0-100%

  const userTag = target.split("@")[0];

  const txt = `🧠 *TES IQ* 🧠

*@${userTag}* memiliki IQ sebesar *${iq}%*
`;

  await conn.sendMessage(m.chat, { 
    text: txt, 
    mentions: [target] 
  }, { quoted: m });
};

handler.help = ["cekiq"];
handler.tags = ["fun"];
handler.command = /^cekiq$/i;

module.exports = handler;