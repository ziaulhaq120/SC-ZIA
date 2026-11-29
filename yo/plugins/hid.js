let handler = async (m, { conn, text }) => {
  if (!text) throw 'Masukkan link grup WhatsApp'

  let args = text.trim().split(/\s+/)
  let link = args.shift()
  let caption = args.join(' ') || ' '

  let invite = link.match(/chat\.whatsapp\.com\/([0-9A-Za-z]+)/i)
  if (!invite) throw 'Link grup tidak valid'

  let code = invite[1]
  let groupId

  // fkontak
  const fkontak = {
    key: {
      participants: "0@s.whatsapp.net",
      remoteJid: "status@broadcast",
      fromMe: false,
      id: "Halo"
    },
    message: {
      contactMessage: {
        vcard: `BEGIN:VCARD
VERSION:3.0
N:Sy;Bot;;;
FN:y
item1.TEL;waid=${m.sender.split('@')[0]}:${m.sender.split('@')[0]}
item1.X-ABLabel:Ponsel
END:VCARD`
      }
    },
    participant: "0@s.whatsapp.net"
  }

  // ambil group id TANPA join ulang
  try {
    let info = await conn.groupGetInviteInfo(code)
    groupId = info.id
  } catch (e) {
    throw 'Gagal mengambil info grup'
  }

  let metadata = await conn.groupMetadata(groupId)
  let members = metadata.participants.map(v => v.id)

  let q = m.quoted ? m.quoted : m
  let mime = (q.msg || q).mimetype || ''

  if (/image/.test(mime)) {
    let media = await q.download()
    await conn.sendMessage(groupId, {
      image: media,
      caption,
      mentions: members
    }, { quoted: fkontak })

  } else if (/video/.test(mime)) {
    let media = await q.download()
    await conn.sendMessage(groupId, {
      video: media,
      caption,
      mentions: members
    }, { quoted: fkontak })

  } else if (/audio/.test(mime)) {
    let media = await q.download()
    await conn.sendMessage(groupId, {
      audio: media,
      mimetype: 'audio/mpeg',
      mentions: members
    }, { quoted: fkontak })

  } else {
    await conn.sendMessage(groupId, {
      text: caption,
      mentions: members
    }, { quoted: fkontak })
  }

  await conn.sendMessage(m.chat, { text: 'Done' }, { quoted: fkontak })
}

handler.help = ['hid <linkgc> <teks>']
handler.tags = ['group']
handler.command = /^(hid|hidetagid|hidid)$/i
handler.admin = false
handler.botAdmin = false

module.exports = handler