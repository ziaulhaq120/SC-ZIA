const axios = require('axios');

// API Text-to-Speech gratis
const TTS_APIS = [
    {
        name: 'Google TTS',
        url: (text) => `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=id&client=tw-ob`,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    },
    {
        name: 'VoiceMaker',
        url: (text) => `https://api.voicemaker.in/v2/tts`,
        method: 'POST',
        data: (text) => ({
            Engine: "neural",
            VoiceId: "id-ID-ArdiNeural",
            LanguageCode: "id-ID",
            Text: text,
            OutputFormat: "mp3",
            SampleRate: 24000,
            Effect: "default",
            MasterSpeed: "0",
            MasterVolume: "0",
            MasterPitch: "0"
        }),
        headers: {
            'Content-Type': 'application/json'
        }
    }
];

async function generateVoice(text) {
    // Coba setiap API sampai berhasil
    for (let api of TTS_APIS) {
        try {
            console.log(`Trying ${api.name}...`);
            
            if (api.method === 'POST') {
                const response = await axios.post(api.url(text), api.data(text), {
                    headers: api.headers,
                    responseType: 'arraybuffer',
                    timeout: 30000
                });
                return Buffer.from(response.data);
            } else {
                const response = await axios.get(api.url(text), {
                    headers: api.headers,
                    responseType: 'arraybuffer',
                    timeout: 30000
                });
                return Buffer.from(response.data);
            }
        } catch (error) {
            console.log(`${api.name} failed:`, error.message);
            continue;
        }
    }
    throw new Error('Semua API TTS gagal');
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
    try {
        if (!text) {
            return m.reply(
                `Masukkan teks untuk diubah menjadi voice note!\n\n` +
                `Contoh penggunaan:\n` +
                `${usedPrefix + command} halo semuanya`
            );
        }

        // Batasi panjang teks
        if (text.length > 500) {
            return m.reply('Teks terlalu panjang! Maksimal 500 karakter.');
        }

        await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key }});

        const audioBuffer = await generateVoice(text);

        if (!audioBuffer || audioBuffer.length === 0) {
            throw new Error('Gagal generate audio');
        }

        await conn.sendMessage(m.chat, {
            audio: audioBuffer,
            mimetype: 'audio/mpeg',
            ptt: true, // voice note
            fileName: 'voice_note.mp3'
        }, { quoted: m });

        await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key }});

    } catch (error) {
        console.error('VN Error:', error);
        await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key }});
        await m.reply(`Gagal membuat voice note!`);
    }
}

handler.help = ['vn <teks>'];
handler.tags = ['tools'];
handler.command = /^(vn|voice|tts)$/i;

module.exports = handler;