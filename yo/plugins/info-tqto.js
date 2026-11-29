let handler = async (m) => {
  let tqto = `*THANKS TO — ZIA-MD*`
  tqto += `\n\n• *Developer:* Zia (ziaulhaq120)`
  tqto += `\n• *Base Script:* ZukaBet`
  tqto += `\n• *WhatsApp Admin:* +62 851-6798-5153`
  tqto += `\n• *Channel:* https://whatsapp.com/channel/0029VbCnWuyEgGfTzdS2h70o`
  tqto += `\n• *Repository:* https://github.com/ziaulhaq120/SC-ZIA.git`
  m.reply(tqto.trim())
}

handler.help = ['tqto', 'thanksto']
handler.tags = ['info']
handler.command = /^(tqto|thanksto|credits)$/i

module.exports = handler
