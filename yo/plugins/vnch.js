const { spawn } = require('child_process');
const { tmpdir } = require('os');
const { join } = require('path');
const fs = require('fs');

let handler = async (m, { conn, usedPrefix, command }) => {
    try {
        await conn.sendMessage(m.chat, {
            react: { text: '⏳', key: m.key }
        })
        
        let q = m.quoted ? m.quoted : m
        let mime = (q.msg || q).mimetype || ''
        
        if (!mime.includes('audio')) {
            await conn.sendMessage(m.chat, {
                react: { text: '❌', key: m.key }
            })
            throw `Silakan reply pesan suara (PTT)!`
        }
        
        let audio = await q.download()
        
        if (!audio) {
            await conn.sendMessage(m.chat, {
                react: { text: '❌', key: m.key }
            })
            throw 'Gagal mengambil audio'
        }
        
        const tempDir = tmpdir()
        const tempFile = join(tempDir, `vnch_${Date.now()}.ogg`)
        
        try {
            await new Promise((resolve, reject) => {
                fs.writeFileSync(join(tempDir, `raw_${Date.now()}.ogg`), audio)
                
                const ffmpeg = spawn('ffmpeg', [
                    '-i', 'pipe:0',
                    '-c:a', 'libopus',
                    '-b:a', '48k',
                    '-ar', '16000',
                    '-ac', '1',
                    '-y',
                    tempFile
                ])
                
                ffmpeg.stdin.write(audio)
                ffmpeg.stdin.end()
                
                ffmpeg.on('close', (code) => {
                    if (code === 0) {
                        console.log('FFmpeg optimized audio saved to:', tempFile)
                        resolve()
                    } else {
                        reject('FFmpeg processing failed')
                    }
                })
                
                ffmpeg.stderr.on('data', (data) => {
                    console.error('FFmpeg stderr:', data.toString())
                })
            })
        } catch (ffmpegError) {
            console.log('FFmpeg tidak tersedia, pakai audio asli')
            fs.writeFileSync(tempFile, audio)
        }
        
        await conn.sendMessage(`${global.idch}`, {
            audio: { url: tempFile },
            mimetype: 'audio/ogg; codecs=opus',
            ptt: true
        })
        
        setTimeout(() => {
            try {
                fs.unlinkSync(tempFile)
                const rawFiles = fs.readdirSync(tempDir).filter(f => f.startsWith('raw_'))
                rawFiles.forEach(file => {
                    try { fs.unlinkSync(join(tempDir, file)) } catch(e) {}
                })
            } catch (e) {
                console.error('Gagal hapus temp file:', e.message)
            }
        }, 10000)
        
        await conn.sendMessage(m.chat, {
            react: { text: '✅', key: m.key }
        })
        
        m.reply('ʙᴇʀʜᴀsɪʟ ᴋɪʀɪᴍ ᴋᴇ ᴄʜᴀɴɴᴇʟ')
        
    } catch (error) {
        console.error(error)
        await conn.sendMessage(m.chat, {
            react: { text: '❌', key: m.key }
        })
    }
}

handler.help = ['vnch']
handler.tags = ['owner']
handler.command = /^(vnch|voicenotechannel)$/i
handler.owner = true

module.exports = handler