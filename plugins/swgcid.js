const uploadFile = require('../lib/uploadFile');
const { createCanvas } = require('canvas');

function randomColor() {
  const colors = [
    '#ff6b6b', '#6b5b95', '#88b04b', '#f7cac9', '#92a8d1',
    '#955251', '#b565a7', '#009b77', '#dd4124', '#45b8ac',
    '#efc050', '#5b5ea6', '#9b2335', '#55b4b0', '#e15d44',
    '#c3447a', '#98b4d4', '#ff6f61', '#6a7fdb', '#45b5aa'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

async function createTextImage(text) {
  const width = 800;
  const height = 400;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = randomColor();
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const maxWidth = width - 100;
  const words = text.split(' ');
  const lines = [];
  let currentLine = words[0];

  for (let i = 1; i < words.length; i++) {
    const word = words[i];
    const width = ctx.measureText(currentLine + " " + word).width;
    if (width < maxWidth) {
      currentLine += " " + word;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }
  lines.push(currentLine);

  const lineHeight = 50;
  const startY = (height - (lines.length * lineHeight)) / 2;

  lines.forEach((line, index) => {
    ctx.fillText(line, width / 2, startY + (index * lineHeight));
  });

  return canvas.toBuffer();
}

function isValidUrl(string) {
  try {
    new URL(string);
    return true;
  } catch (_) {
    return false;
  }
}

let handler = async (m, { conn, args }) => {
  try {
    if (!args[0]) {
      await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
      return m.reply(`❌ Masukkan link grup!\n\nContoh:\n• Dengan reply media: reply foto lalu ketik .swgcid https://chat.whatsapp.com/XXX\n• Dengan URL media: .swgcid https://chat.whatsapp.com/XXX|https://example.com/image.jpg\n• Dengan teks: .swgcid https://chat.whatsapp.com/XXX|Teks yang mau ditampilkan`)
    }

    await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });

    let input = args.join(' ')
    let target, mediaUrl, caption, mediaType

    // Cek jika menggunakan format pipe
    if (input.includes('|')) {
      let parts = input.split('|').map(part => part.trim())
      target = parts[0]
      
      // Validasi target harus link WhatsApp
      if (!target.includes('chat.whatsapp.com')) {
        await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
        return m.reply('❌ Bagian pertama harus link WhatsApp group (chat.whatsapp.com)')
      }

      // Jika bagian kedua adalah URL media yang valid
      if (parts[1] && isValidUrl(parts[1])) {
        mediaUrl = parts[1]
        caption = parts.slice(2).join('|') || ''
        
        // Tentukan tipe media dari URL
        if (mediaUrl.match(/\.(jpg|jpeg|png|gif|webp|bmp)$/i)) {
          mediaType = 'image'
        } else if (mediaUrl.match(/\.(mp4|avi|mov|mkv|webm|flv|3gp)$/i)) {
          mediaType = 'video'
        } else if (mediaUrl.match(/\.(mp3|aac|ogg|wav|m4a)$/i)) {
          mediaType = 'audio'
        } else {
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          return m.reply('❌ Format media tidak didukung! Gunakan image, video, atau audio.')
        }
      } 
      // Jika bagian kedua adalah teks (buat gambar dari teks)
      else if (parts[1]) {
        let text = parts.slice(1).join('|')
        
        let textImageBuffer = await createTextImage(text)
        mediaUrl = await uploadFile(textImageBuffer)
        mediaType = 'image'
        caption = ''
      } else {
        await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
        return m.reply('❌ Berikan URL media atau teks setelah link grup!')
      }
    } 
    // Jika hanya link grup saja (pakai reply media)
    else {
      target = args[0]
      
      if (!target.includes('chat.whatsapp.com')) {
        await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
        return m.reply('❌ Link harus dari WhatsApp group (chat.whatsapp.com)')
      }

      let q = m.quoted ? m.quoted : m
      let mime = (q.msg || q).mimetype || ''
      
      if (!mime || !/image|video|audio/.test(mime)) {
        await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
        return m.reply('❌ Reply media (foto/video/audio) atau gunakan format dengan pipe!')
      }

      let media = await q.download()
      if (!media) throw new Error('Gagal download media')
      
      mediaUrl = await uploadFile(media)
      if (!mediaUrl) throw new Error('Gagal upload media')

      if (mime.includes('image')) mediaType = 'image'
      else if (mime.includes('video')) mediaType = 'video' 
      else if (mime.includes('audio')) mediaType = 'audio'

      caption = args.slice(1).join(' ') || ''
    }

    // Dapatkan info grup
    let inviteCode = target.split('/').pop().split('?')[0]
    let groupInfo = await conn.groupGetInviteInfo(inviteCode)
    let jid = groupInfo.id

    // Kirim status grup
    let statusMsg = {
      groupStatusMessage: {
        [mediaType]: { url: mediaUrl },
        caption: caption
      }
    }

    await conn.sendMessage(jid, statusMsg)
    
    await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
    await m.reply(`✅ Berhasil kirim status grup!\n📁 Tipe: ${mediaType}\n👥 Grup: ${groupInfo.subject || jid}`)

  } catch (error) {
    console.error(error)
    await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
    m.reply(`❌ Gagal: ${error.message}`)
  }
}

handler.help = ['swgcid <link_grup>']
handler.tags = ['tools']
handler.command = /^(swgcid)$/i
handler.admin = true
handler.botAdmin = true

module.exports = handler