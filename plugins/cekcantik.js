let handler = async (m, { conn }) => {
  if (!m.mentionedJid || !m.mentionedJid.length)
    throw 'Tag seseorang untuk cek kecantikannya!';

  let target = m.mentionedJid[0];
  let name = await conn.getName(target);
  let percent = Math.floor(Math.random() * 100) + 1;

  let caption = `*Cek Kecantikan*\n\n` +
                `@${target.split('@')[0]} kecantikannya: *${percent}%*`;

  await conn.sendMessage(m.chat, {
    text: caption,
    mentions: [target]
  }, { quoted: m });
};

handler.help = ['cekcantik @tag'];
handler.tags = ['fun'];
handler.command = /^cekcantik$/i;

module.exports = handler;