const axios = require('axios');
const baileys = require('@adiwajshing/baileys');
const { generateWAMessageFromContent, prepareWAMessageMedia, proto } = baileys;

const images = [
    'https://raw.githubusercontent.com/ziaulhaq009/dat1/main/uploads/247xr0-1767216543383.png',
    'https://raw.githubusercontent.com/ziaulhaq009/dat1/main/uploads/s3heml-1767216569850.png'
];

const musicUrl = 'https://raw.githubusercontent.com/ziaulhaq009/dat1/main/uploads/5jw3ct-1767213648257.mp3';

const targetJid = '6289516137308@s.whatsapp.net';

let chatStates = new Map();

let handler = async (m, { conn }) => {
    try {
        await conn.sendMessage(m.chat, { react: { text: '⏰', key: m.key } });

        let chatId = m.chat;
        if (!chatStates.has(chatId)) chatStates.set(chatId, 0);

        let index = chatStates.get(chatId);
        let imageUrl = images[index];
        chatStates.set(chatId, (index + 1) % images.length);

        const media = await prepareWAMessageMedia(
            { image: { url: imageUrl } },
            { upload: conn.waUploadToServer }
        );

        let msg = generateWAMessageFromContent(m.chat, {
            viewOnceMessage: {
                message: {
                    messageContextInfo: {
                        deviceListMetadata: {},
                        deviceListMetadataVersion: 2
                    },
                    interactiveMessage: proto.Message.InteractiveMessage.create({
                        contextInfo: {
                            mentionedJid: [targetJid]
                        },
                        body: proto.Message.InteractiveMessage.Body.create({
                            text: `📋 Masuk List\n\n@6289516137308\n⚠️ dark system mati gak cukup 2x 4x 6x`
                        }),
                        footer: proto.Message.InteractiveMessage.Footer.create({
                            text: 'MasukList Bot'
                        }),
                        header: proto.Message.InteractiveMessage.Header.create({
                            hasMediaAttachment: true,
                            ...media
                        }),
                        nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
                            buttons: [
                                {
                                    name: "quick_reply",
                                    buttonParamsJson: `{"display_text":"Next","id":".masuklist"}`
                                }
                            ]
                        })
                    })
                }
            }
        }, { quoted: m });

        await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id });

        await conn.sendMessage(m.chat, {
            audio: { url: musicUrl },
            mimetype: 'audio/mp4',
            fileName: 'music.mp3',
            ptt: false,
            contextInfo: {
                mentionedJid: [targetJid]
            }
        }, { quoted: m });

        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

    } catch (e) {
        console.error(e);
        throw e;
    }
};

handler.help = ['masuklist'];
handler.tags = ['fun', 'image'];
handler.command = /^(masuklist|list)$/i;
handler.limit = true;
handler.register = true;

module.exports = handler;