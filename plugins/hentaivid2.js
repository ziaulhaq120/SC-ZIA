const axios = require('axios');
const baileys = require('@adiwajshing/baileys');
const { generateWAMessageFromContent, prepareWAMessageMedia, proto } = baileys;

let handler = async (m, { conn, args, text, usedPrefix, command }) => {
try {
await m.reply('⏳ Tunggu sebentar...');

let { title, video } = await hentaivid(); 
const media = await prepareWAMessageMedia({ video: { url: video } }, { upload: conn.waUploadToServer }); 
let msg = generateWAMessageFromContent(m.chat, { 
viewOnceMessage: { 
message: { 
messageContextInfo: { 
deviceListMetadata: {}, 
deviceListMetadataVersion: 2 
}, 
interactiveMessage: proto.Message.InteractiveMessage.create({ 
body: proto.Message.InteractiveMessage.Body.create({ 
text: `\`${title}\`` 
}), 
footer: proto.Message.InteractiveMessage.Footer.create({ 
text: 'HentaiVidBot' 
}), 
header: proto.Message.InteractiveMessage.Header.create({ 
hasMediaAttachment: true, 
...media 
}), 
nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({ 
buttons: [ 
{ 
name: "quick_reply", 
buttonParamsJson: `{"display_text": "Next Hentai", "id": "${usedPrefix + command}"}` 
} 
] 
}) 
}) 
} 
} 
}, { quoted: m, userJid: m.sender }); 

conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id }); 
} catch (e) { 
console.error(e); 
await m.reply('❌ Gagal mengambil video hentai. Silakan coba lagi.'); 
} 
};

handler.help = ['hentaivid2'];
handler.tags = ['nsfw'];
handler.command = /^(hentaivid2)$/i;
handler.limit = true;
handler.register = true;
handler.nsfw = true;
handler.premium = true;

module.exports = handler;

async function hentaivid() {
return new Promise(async (resolve, reject) => {
try {
const response = await axios({
method: 'GET',
url: 'https://api.vreden.my.id/api/v1/random/hentai',
headers: {
'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Mobile Safari/537.36'
}
});

const data = response.data;
if (!data.status || !data.result || data.result.length === 0) {
return reject("Tidak ada video hentai ditemukan.");
}

// Filter hanya video MP4
const videos = data.result.filter(item => item.type === 'video/mp4' && item.video_1);
if (videos.length === 0) {
return reject("Tidak ada video MP4 yang tersedia.");
}

const randomVideo = videos[Math.floor(Math.random() * videos.length)];
const result = {
title: randomVideo.title,
video: randomVideo.video_1,
category: randomVideo.category,
views: randomVideo.views_count
};

resolve(result);
} catch (error) {
console.error('Error fetching hentai video:', error);
reject("Gagal mengambil data dari API.");
}
});
}