let handler = async (m, { conn }) => {
  if (!m.mentionedJid || !m.mentionedJid.length)
    throw 'Tag seseorang untuk diramal kapan matinya!';

  let target = m.mentionedJid[0];
  let name = await conn.getName(target);

  // Fungsi buat tanggal dan waktu acak
  function randomDateTime() {
    const now = new Date();
    const maxFuture = new Date(now.getFullYear() + 80, 11, 31);
    const randomTime = now.getTime() + Math.random() * (maxFuture.getTime() - now.getTime());
    const date = new Date(randomTime);
    
    const format = date.toLocaleString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    
    return format;
  }

  let caption = `*☠️ Ramalan Kematian ☠️*\n\n` +
                `@${target.split('@')[0]} akan mati pada:\n` +
                `*${randomDateTime()}*\n\n` +
                `Cepat taubat dah, waktu gak ada yang tahu...\n(Jangan percaya, ini cuma ramalan bot!)`;

  await conn.sendMessage(m.chat, {
    text: caption,
    mentions: [target]
  }, { quoted: m });
};

handler.help = ['cekmati @tag'];
handler.tags = ['fun'];
handler.command = /^cekmati$/i;

module.exports = handler;