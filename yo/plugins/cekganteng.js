let handler = async (m, { conn, text }) => {
  if (!m.mentionedJid || !m.mentionedJid.length)
    throw 'Tag seseorang untuk cek kegantengannya!';

  let target = m.mentionedJid[0];
  let name = await conn.getName(target);

  // Daftar owner (pastikan sesuai format global.owner)
  let owner = global.owner.map(v => v.includes('@s.whatsapp.net') ? v : v + '@s.whatsapp.net');
  let isOwner = owner.includes(target);

  let percent = isOwner ? 200 : Math.floor(Math.random() * 100) + 1;

  let caption = `*Cek Kegantengan*\n\n` +
                `@${target.split('@')[0]} kegantengannya: *${percent}%*`;

  await conn.sendMessage(m.chat, {
    text: caption,
    mentions: [target]
  }, { quoted: m });
};

handler.help = ['cekganteng @tag'];
handler.tags = ['fun'];
handler.command = /^cekganteng$/i;

module.exports = handler;