let handler = async (m, { conn, args, usedPrefix }) => {
    let type = ''
    let id = ''

    if (args[0]) {
        let link = args[0].trim()

        if (/chat\.whatsapp\.com\/([A-Za-z0-9]+)/i.test(link)) {
            let code = link.match(/chat\.whatsapp\.com\/([A-Za-z0-9]+)/i)[1]
            try {
                let info = await conn.groupGetInviteInfo(code)
                id = info.id
                type = 'GROUP / KOMUNITAS'
            } catch {
                throw 'Link grup tidak valid atau tidak bisa diambil'
            }
        } 
        else if (/whatsapp\.com\/channel\/([A-Za-z0-9]+)/i.test(link)) {
            let code = link.match(/whatsapp\.com\/channel\/([A-Za-z0-9]+)/i)[1]
            id = code + '@newsletter'
            type = 'SALURAN'
        } 
        else if (/whatsapp\.com\/community\/([A-Za-z0-9]+)/i.test(link)) {
            id = link.match(/whatsapp\.com\/community\/([A-Za-z0-9]+)/i)[1]
            type = 'KOMUNITAS'
        } 
        else {
            throw 'Link WhatsApp tidak dikenali'
        }
    } 
    else {
        if (!m.quoted) {
            throw `Gunakan:\n${usedPrefix}cekidlink <link>\natau reply pesan group / saluran`
        }

        id = m.quoted.chat

        if (id.endsWith('@newsletter')) {
            type = 'SALURAN'
        } else if (id.endsWith('@g.us')) {
            type = 'GROUP / KOMUNITAS'
        } else {
            throw 'Reply pesan group atau saluran'
        }
    }

    await conn.sendMessage(m.chat, {
        interactiveMessage: {
            header: 'CEK ID GROUP / KOMUNITAS / SALURAN',
            title: 'WHATSAPP ID',
            footer: 'ᴢɪᴀ-ᴍᴅ',
            buttons: [
                {
                    name: "cta_copy",
                    buttonParamsJson: JSON.stringify({
                        display_text: "copy",
                        id: "copy_id",
                        copy_code: id
                    })
                }
            ]
        }
    }, { quoted: m })
}

handler.command = /^(cekidlink)$/i
handler.tags = ['tools']
handler.help = ['cekidlink <link> | reply pesan']
module.exports = handler