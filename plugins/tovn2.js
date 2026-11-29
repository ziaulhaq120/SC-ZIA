const { spawn } = require('child_process');
const { tmpdir } = require('os');
const { join } = require('path');
const fs = require('fs');

let handler = async (m, { conn, usedPrefix, command, text }) => {
    if (!m.quoted) {
        return m.reply(`[❗] Reply audio dengan command /${usedPrefix + command} <text>`);
    }
    try {
        await conn.sendMessage(m.chat, { react: { text: '⏱️', key: m.key } });
        
        let tujuan = text;
        let audioBuffer = await m.quoted.download();
        
        let pttBuffer = await convertAudioToPTT(audioBuffer);
        
        await conn.sendMessage(`${global.idch}`, {
            audio: pttBuffer, 
            mimetype: "audio/ogg; codecs=opus", 
            ptt: true, 
            fileName: `${tujuan || 'audio'}.opus`,
            contextInfo: {
                isForwarded: true, 
                mentionedJid: [m.sender],
                businessMessageForwardInfo: { 
                    businessOwnerJid: "17066043972@s.whatsapp.net" 
                }, 
                forwardedNewsletterMessageInfo: {
                    newsletterName: `${text}`,
                    newsletterJid: `${global.idch}`
                }
            }
        }, { quoted: m });
        
        await m.reply(`D o n e ✔️\n> Audio Berhasil Dikirm Ke Channel dengan WM : ${text}`);
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
        
    } catch (err) {
        console.error(err);
        m.reply('Error: ' + err.message);
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
    }
};

function convertAudioToPTT(inputBuffer) {
    return new Promise((resolve, reject) => {
        const tempInput = join(tmpdir(), `input_${Date.now()}.mp3`);
        const tempOutput = join(tmpdir(), `output_${Date.now()}.opus`);
        
        fs.writeFileSync(tempInput, inputBuffer);
        
        const ffmpeg = spawn('ffmpeg', [
            '-i', tempInput,
            '-c:a', 'libopus',
            '-b:a', '128k',
            '-vbr', 'on',
            '-compression_level', '10',
            '-application', 'voip',
            '-ar', '48000',
            '-ac', '1',
            '-f', 'ogg',
            tempOutput
        ]);
        
        ffmpeg.on('close', (code) => {
            try { fs.unlinkSync(tempInput); } catch (e) {}
            
            if (code === 0) {
                const outputBuffer = fs.readFileSync(tempOutput);
                try { fs.unlinkSync(tempOutput); } catch (e) {}
                resolve(outputBuffer);
            } else {
                try { fs.unlinkSync(tempOutput); } catch (e) {}
                resolve(inputBuffer);
            }
        });
        
        ffmpeg.on('error', () => {
            try { fs.unlinkSync(tempInput); } catch (e) {}
            try { fs.unlinkSync(tempOutput); } catch (e) {}
            resolve(inputBuffer);
        });
    });
}

handler.help = ['tovnsaluran'];
handler.command = /^(tovn2)$/i;
handler.tags = ['tools'];

module.exports = handler;