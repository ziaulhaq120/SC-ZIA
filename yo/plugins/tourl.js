const baileys = require('@adiwajshing/baileys')
const uploadImage = require('../lib/uploadImage')

let handler = async (m, { conn }) => {
  let q = m.quoted ? m.quoted : m
  let rawMsg = q.msg || q.message?.[q.mtype]
  let msgObj = rawMsg && typeof rawMsg === 'object' ? rawMsg : q
  let mime = msgObj?.mimetype || q.mimetype || ''
  if (!mime) throw 'Tidak ada media yang ditemukan'

  let mediaType = (q.mtype || '').replace(/Message$/i, '')
  let media = typeof q.download === 'function'
    ? await q.download()
    : await conn.downloadM(msgObj, mediaType)

  if (!media || !media.length) throw 'Gagal mengunduh media'

  let fileSizeLimit = 5 * 1024 * 1024
  if (media.length > fileSizeLimit) {
    throw 'Ukuran media tidak boleh melebihi 5MB'
  }

  let link = await uploadImage(media)
  if (!link) throw 'Gagal mengunggah media'

  const teks = `${link}\n${media.length} Byte(s)\n(Tidak Ada Tanggal Kedaluwarsa)`

  const payload = {
    viewOnceMessage: {
      message: {
        messageContextInfo: {
          deviceListMetadata: {},
          deviceListMetadataVersion: 2
        },
        interactiveMessage: baileys.proto.Message.InteractiveMessage.create({
          body: baileys.proto.Message.InteractiveMessage.Body.create({
            text: teks
          }),
          footer: baileys.proto.Message.InteractiveMessage.Footer.create({
            text: 'ZIA-MD • To URL'
          }),
          nativeFlowMessage: baileys.proto.Message.InteractiveMessage.NativeFlowMessage.create({
            buttons: [
              {
                name: 'cta_copy',
                buttonParamsJson: JSON.stringify({
                  display_text: 'Salin URL',
                  id: 'copy_url_btn',
                  copy_code: String(link)
                })
              }
            ]
          })
        })
      }
    }
  }

  const msg = baileys.generateWAMessageFromContent(m.chat, payload, {
    userJid: conn.user?.jid || conn.user?.id,
    quoted: m
  })

  await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
}

handler.help = ['tourl <reply image>']
handler.tags = ['tools']
handler.command = /^(upload|tourl)$/i
handler.limit = true

module.exports = handler