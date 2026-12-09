const axios = require('axios')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { execFile } = require('child_process')
const { promisify } = require('util')

const execFileAsync = promisify(execFile)
const SOUNDCLOUD_REGEX = /https?:\/\/(?:(?:www\.|m\.)?soundcloud\.com|on\.soundcloud\.com)\/[^\s]+/i

async function resolvePlaylistUrl(data) {
    if (data.cdnUrl && /\.m3u8(\?|$)/i.test(data.cdnUrl)) {
        return data.cdnUrl
    }

    const candidates = [
        ...(Array.isArray(data.downloadUrls) ? data.downloadUrls.map(x => x?.url) : []),
        data.streamUrl,
        data.cdnUrl
    ].filter(u => typeof u === 'string' && /^https?:\/\//i.test(u))

    for (const u of candidates) {
        if (/\.m3u8(\?|$)/i.test(u)) return u
        try {
            const res = await axios.get(u, {
                timeout: 15000,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                    'Accept': 'application/json, text/plain, */*'
                },
                validateStatus: () => true
            })
            if (typeof res.data === 'object' && res.data?.url) {
                return String(res.data.url)
            }
            const txt = String(res.data || '')
            if (txt.includes('#EXTM3U')) return u
            const matchJson = txt.match(/"url"\s*:\s*"([^"]+)"/)
            if (matchJson?.[1]) return matchJson[1].replace(/\\u0026/g, '&')
        } catch {}
    }

    throw new Error('URL stream/playlist tidak ditemukan dari respons SongVerter')
}

async function hasFfmpeg() {
    try {
        await execFileAsync('ffmpeg', ['-version'], { timeout: 5000 })
        return true
    } catch {
        return false
    }
}

async function hlsToAudioBuffer(m3u8Url) {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'scdl-'))
    const outMp3 = path.join(tmpDir, 'out.mp3')

    try {
        if (await hasFfmpeg()) {
            await execFileAsync(
                'ffmpeg',
                [
                    '-y',
                    '-protocol_whitelist', 'file,http,https,tcp,tls,crypto',
                    '-i', m3u8Url,
                    '-vn',
                    '-c:a', 'libmp3lame',
                    '-b:a', '192k',
                    outMp3
                ],
                { timeout: 120000 }
            )
            if (fs.existsSync(outMp3) && fs.statSync(outMp3).size > 1024) {
                return {
                    buffer: fs.readFileSync(outMp3),
                    mimetype: 'audio/mpeg',
                    ext: 'mp3'
                }
            }
        }

        const plRes = await axios.get(m3u8Url, {
            timeout: 15000,
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
        })
        const playlistText = String(plRes.data || '')
        const baseUrl = new URL(m3u8Url)
        const lines = playlistText
            .split(/\r?\n/)
            .map(l => l.trim())
            .filter(l => l && !l.startsWith('#'))

        const segUrls = lines.map(l => new URL(l, baseUrl).toString())
        if (!segUrls.length) {
            throw new Error('Segmen audio HLS kosong')
        }

        const chunks = []
        const batchSize = 8
        for (let i = 0; i < segUrls.length; i += batchSize) {
            const slice = segUrls.slice(i, i + batchSize)
            const batchBufs = await Promise.all(
                slice.map(async seg => {
                    const r = await axios.get(seg, {
                        responseType: 'arraybuffer',
                        timeout: 20000,
                        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
                    })
                    return Buffer.from(r.data)
                })
            )
            chunks.push(...batchBufs)
        }

        return {
            buffer: Buffer.concat(chunks),
            mimetype: 'audio/mp4',
            ext: 'm4a'
        }
    } finally {
        try {
            fs.rmSync(tmpDir, { recursive: true, force: true })
        } catch {}
    }
}

async function fetchSoundCloudTrack(trackUrl) {
    const res = await axios.post(
        'https://www.songverter.com/api/soundcloud',
        { url: trackUrl },
        {
            timeout: 25000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
                'Content-Type': 'application/json',
                'Referer': 'https://www.songverter.com/en/soundcloudtomp3',
                'Origin': 'https://www.songverter.com'
            }
        }
    )

    const body = res.data || {}
    if (!body.success || !body.data) {
        const msg = body.error?.message || body.error?.code || 'Gagal mengambil data lagu dari SongVerter'
        throw new Error(msg)
    }

    const data = body.data
    const m3u8Url = await resolvePlaylistUrl(data)
    const audio = await hlsToAudioBuffer(m3u8Url)

    return {
        title: data.title || 'SoundCloud Track',
        artist: data.artist || '-',
        duration: data.durationFormatted || (data.duration ? `${data.duration}s` : '-'),
        genre: data.genre || '-',
        thumbnail: data.thumbnail || '',
        ...audio
    }
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
    const rawInput = (text || m.quoted?.text || '').trim()
    const match = rawInput.match(SOUNDCLOUD_REGEX)
    if (!match) {
        return m.reply(`Kirim link SoundCloud yang valid.\nContoh: *${usedPrefix + command}* https://soundcloud.com/artist/track-name`)
    }

    await m.reply('⏳ Mengambil & memproses audio SoundCloud...')

    try {
        const track = await fetchSoundCloudTrack(match[0])
        const caption = [
            `🎧 *SOUNDCLOUD DOWNLOADER*`,
            `• *Judul:* ${track.title}`,
            `• *Artis:* ${track.artist}`,
            `• *Durasi:* ${track.duration}`,
            `• *Genre:* ${track.genre}`
        ].join('\n')

        if (track.thumbnail) {
            try {
                await conn.sendMessage(m.chat, { image: { url: track.thumbnail }, caption }, { quoted: m })
            } catch {
                await m.reply(caption)
            }
        } else {
            await m.reply(caption)
        }

        const safeName = `${String(track.title).replace(/[\\/:*?"<>|]/g, '').slice(0, 60) || 'soundcloud'}.${track.ext}`
        await conn.sendMessage(
            m.chat,
            {
                audio: track.buffer,
                mimetype: track.mimetype,
                ptt: false,
                fileName: safeName
            },
            { quoted: m }
        )
    } catch (err) {
        console.error('[SOUNDCLOUD ERR]', err)
        await m.reply(`Gagal memproses SoundCloud: ${err.message}`)
    }
}

handler.help = ['soundcloud', 'sd']
handler.tags = ['downloader']
handler.command = /^(soundcloud|sd)$/i
handler.limit = true

module.exports = handler
