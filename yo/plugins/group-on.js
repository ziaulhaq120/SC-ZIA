const handler = async (m, { conn, usedPrefix, command, args, isOwner, isAdmin, isROwner }) => {
  let isEnable = /true|enable|(turn)?on|1/i.test(command)
  let chat = global.db.data.chats[m.chat]
  let user = global.db.data.users[m.sender]
  let bot = global.db.data.settings[conn.user.jid] || {}
  let type = (args[0] || '').toLowerCase()
  let isAll = false, isUser = false

  switch (type) {
    case 'freply':
    case 'fakereply':
      isAll = true
      if (!isOwner) {
        global.dfail('owner', m, conn)
        throw false
      }
      bot.freply = isEnable
      break

    case 'welcome':
    case 'bye':
    case 'antinsfw':
    case 'animeupdate':
    case 'detect':
    case 'viewonce':
    case 'antiviewonce':
    case 'desc':
    case 'antidelete':
    case 'autodelvn':
    case 'bcjoin':
    case 'antilink':
    case 'antifoto':
    case 'antiaudio':
    case 'antivideo':
    case 'antibot':
    case 'acc':
    case 'antisticker':
    case 'antitoxic':
    case 'antibadword':
    case 'antispam':
    case 'getmsg':
      if (!m.isGroup) {
        if (!isOwner) {
          global.dfail('group', m, conn)
          throw false
        }
      } else if (!(isAdmin || isOwner)) {
        global.dfail('admin', m, conn)
        throw false
      }
      chat[type.replace('antiviewonce', 'viewonce')] = isEnable
      break

    case 'clear':
      isAll = true
      if (!isOwner) {
        global.dfail('owner', m, conn)
        throw false
      }
      bot.clear = isEnable
      break

    case 'public':
      isAll = true
      if (!isROwner) {
        global.dfail('rowner', m, conn)
        throw false
      }
      global.opts['self'] = !isEnable
      break

    case 'autojoin':
    case 'autojoin':
    case 'autoai':
    case 'simi':
    case 'simi2':
    case 'simivoice':
    case 'autoreply':
    case 'autosticker':
      if (!isROwner) {
        global.dfail('rowner', m, conn)
        throw false
      }
      chat[type] = isEnable
      break

    case 'anticall':
      if (!m.isGroup) {
        if (!isOwner) {
          global.dfail('group', m, conn)
          throw false
        }
      } else if (!(isAdmin || isOwner)) {
        global.dfail('admin', m, conn)
        throw false
      }
      bot.antiCall = isEnable
      break

    case 'autolevelup':
      isUser = true
      user.autolevelup = isEnable
      break

    case 'mycontact':
    case 'mycontacts':
    case 'whitelistcontact':
    case 'whitelistcontacts':
    case 'whitelistmycontact':
    case 'whitelistmycontacts':
      if (!isOwner) {
        global.dfail('owner', m, conn)
        throw false
      }
      conn.callWhitelistMode = isEnable
      break

    case 'restrict':
      isAll = true
      if (!isOwner) {
        global.dfail('owner', m, conn)
        throw false
      }
      global.opts['restrict'] = isEnable
      break

    case 'game':
    case 'rpg':
      isAll = true
      if (!isOwner) {
        global.dfail('owner', m, conn)
        throw false
      }
      chat[type + 's'] = isEnable
      break

    case 'adminonly':
      isAll = true
      if (!isAdmin) {
        global.dfail('owner', m, conn)
        throw false
      }
      chat.adminonly = isEnable
      break

    case 'joinonly':
      if (!isROwner) {
        global.dfail('rowner', m, conn)
        throw false
      }
      bot.allakses = isEnable
      break

    case 'onlyprem':
      if (!isROwner) {
        global.dfail('rowner', m, conn)
        throw false
      }
      bot.onlyprem = isEnable
      break

    case 'nyimak':
    case 'autoread':
    case 'pconly':
    case 'privateonly':
    case 'gconly':
    case 'grouponly':
    case 'swonly':
    case 'statusonly':
      isAll = true
      if (!isROwner) {
        global.dfail('rowner', m, conn)
        throw false
      }
      global.opts[type.replace(/(private|group|status)/, m => {
        return { private: 'pc', group: 'gc', status: 'sw' }[m] || m
      }) + 'only'] = isEnable
      break

    case 'viewstory':
    case 'autobio':
    case 'backup':
      if (!isROwner) {
        global.dfail('rowner', m, conn)
        throw false
      }
      bot[type] = isEnable
      break

    default:
      return m.reply(`List Option :

*Group:*
- welcome, bye, detect, desc, antidelete, viewonce, acc
- autodelvn, antibot, antilink, antifoto, antiaudio, antivideo
- antispam, antisticker, antinsfw, antitoxic, antibadword
- adminonly, getmsg, animeupdate, bcjoin

*Bot:*
- public, simi, simi2, simivoice, autoreply, autosticker, autoai
- autocall, autobio, backup, joinonly, onlyprem, autoread
- restrict, nyimak, pconly, gconly, swonly, clear, freply
- game, rpg, viewstory

*User:*
- autolevelup

Contoh: 
${usedPrefix}on welcome
${usedPrefix}off antispam
`)
  }

  m.reply(`PENGATURAN

*Type:* ${type}
*Status:* ${isEnable ? 'Aktif ✓' : 'Nonaktif ✗'}
*Untuk:* ${isAll ? 'Bot Ini' : isUser ? 'User Ini' : 'Chat Ini'}`)
}

handler.help = ['enable', 'disable']
handler.tags = ['group', 'owner']
handler.command = /^((en|dis)able2|(tru|fals)e|(turn)?o(n2|ff2)|[01])$/i
handler.botAdmin = true

module.exports = handler