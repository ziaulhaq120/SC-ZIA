const axios = require('axios')
const crypto = require('crypto')

async function txt2vid(prompt, ratio = '16:9') {
    const _ratio = ['16:9', '9:16', '1:1', '4:3', '3:4']
    if (!prompt) throw '❌ Masukkan teks untuk dijadikan video.'
    if (!_ratio.includes(ratio)) throw `📐 Rasio tidak valid. Pilih salah satu: ${_ratio.join(', ')}`

    const { data: cf } = await axios.get('https://api.nekorinn.my.id/tools/rynn-stuff', {
        params: {
            mode: 'turnstile-min',
            siteKey: '0x4AAAAAAATOXAtQtziH-Rwq',
            url: 'https://www.yeschat.ai/features/text-to-video-generator',
            accessKey: 'a40fc14224e8a999aaf0c26739b686abfa4f0b1934cda7fa3b34522b0ed5125d'
        }
    })

    const uid = crypto.createHash('md5').update(Date.now().toString()).digest('hex')
    const { data: task } = await axios.post('https://aiarticle.erweima.ai/api/v1/secondary-page/api/create', {
        prompt,
        imgUrls: [],
        quality: '540p',
        duration: 5,
        autoSoundFlag: false,
        soundPrompt: '',
        autoSpeechFlag: false,
        speechPrompt: '',
        speakerId: 'Auto',
        aspectRatio: ratio,
        secondaryPageId: 388,
        channel: 'PIXVERSE',
        source: 'yeschat.ai',
        type: 'features',
        watermarkFlag: false,
        privateFlag: false,
        isTemp: true,
        vipFlag: false
    }, {
        headers: {
            uniqueid: uid,
            verify: cf.result.token
        }
    })

    while (true) {
        const { data } = await axios.get(`https://aiarticle.erweima.ai/api/v1/secondary-page/api/${task.data.recordId}`, {
            headers: {
                uniqueid: uid,
                verify: cf.result.token
            }
        })

        if (data.data.state === 'success') return JSON.parse(data.data.completeData)
        await new Promise(res => setTimeout(res, 1000))
    }
}

let handler = async (m, { conn, text, args }) => {
    if (!text) return m.reply('✏️ Masukkan teks yang ingin diubah menjadi video.\n\nContoh:\n*.texttovid wanita duduk di pantai*')
    m.reply('⏳ *Sedang membuat video dari teks...*\nMohon tunggu sekitar 30-60 detik.')

    try {
        let data = await txt2vid(text)
        if (!data?.videoUrl) throw '❌ Gagal mendapatkan URL video.'
        await conn.sendFile(m.chat, data.videoUrl, 'result.mp4', `✅ *Berhasil dibuat dari teks!*\n\n📽 Judul: ${data.title || 'Tanpa judul'}\n📐 Rasio: ${data.aspectRatio}`, m)
    } catch (e) {
        console.error(e)
        m.reply('❌ Gagal membuat video. Coba lagi nanti atau gunakan teks yang berbeda.')
    }
}

handler.command = /^texttovid$/i
handler.help = ['texttovid <prompt>']
handler.tags = ['ai']

module.exports = handler