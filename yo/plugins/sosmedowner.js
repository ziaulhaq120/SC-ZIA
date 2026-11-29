let handler = async (m, { conn }) => {
    await conn.sendMessage(m.chat, {
        interactiveMessage: {
            header: "bantu follow gais",
            title: "Connect With Us",
            footer: "social owner",
            buttons: [
                {
                    name: "cta_url",
                    buttonParamsJson: JSON.stringify({
                        display_text: "Instagram",
                        url: "https://www.instagram.com/zia_ulhaq12?igsh=MXZpejVwNm9rbGFwNQ=="
                    })
                },
                {
                    name: "cta_url",
                    buttonParamsJson: JSON.stringify({
                        display_text: "GitHub",
                        url: "https://github.com/ziaulhaq120"
                    })
                },
                {
                    name: "cta_url",
                    buttonParamsJson: JSON.stringify({
                        display_text: "TikTok",
                        url: "https://vm.tiktok.com/ZSHEjcYMYcPk1-vZbOp/"
                    })
                }
            ]
        }
    }, { quoted: m })
}

handler.help = ['sosmedowner']
handler.tags = ['owner']
handler.command = /^(sosmedowner|sosmedadmin)$/i
handler.owner = false

module.exports = handler