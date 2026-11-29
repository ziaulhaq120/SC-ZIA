const axios = require('axios')

let handler = async (m, { conn, text }) => {
    if (!text) throw `Teksnya mana?\nContoh: .iphone-quoted halo`

    try {
        let res = await axios.get(`https://api.privatezia.biz.id/api/generator/iphone-quoted`, {
            params: { text },
            responseType: 'arraybuffer'
        })

        await conn.sendFile(m.chat, res.data, 'iphone-quoted.jpg', '', m)
    } catch (e) {
        console.error(e)
        throw 'Gagal membuat iPhone Quoted'
    }
}

handler.help = ['iosquted <teks>']
handler.tags = ['maker']
handler.command = /^iosquted$/i
handler.limit = true

module.exports = handler