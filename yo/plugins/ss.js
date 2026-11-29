const {
  randomBytes,
  createCipheriv,
  createHmac,
  createHash,
  hkdfSync
} = require('node:crypto')
const { writeFile, unlink, readFile } = require('node:fs/promises')
const { existsSync } = require('node:fs')
const { spawn } = require('node:child_process')
const { tmpdir } = require('node:os')
const { join } = require('node:path')

const getProto = () => {
  for (const pkg of ['baileys', '@whiskeysockets/baileys', '@adiwajshing/baileys']) {
    try {
      const mod = require(pkg)
      if (mod?.proto) return mod.proto
    } catch {}
  }
  throw new Error('Modul proto Baileys tidak ditemukan')
}

const getQuotedMedia = (m, proto) => {
  const isMediaNode = node => {
    if (!node) return false
    const mime = node.msg?.mimetype || node.mimetype || ''
    return (
      node.mtype === 'audioMessage' ||
      node.mtype === 'videoMessage' ||
      /^audio\/|^video\//i.test(mime)
    )
  }

  if (isMediaNode(m.quoted)) {
    const q = m.quoted
    const mime = q.msg?.mimetype || q.mimetype || ''
    const kind = q.mtype === 'videoMessage' || /^video\//i.test(mime) ? 'video' : 'audio'
    return {
      node: q,
      kind,
      msgObj: q.msg || q.message?.audioMessage || q.message?.videoMessage || q
    }
  }

  const ctx =
    m.message?.extendedTextMessage?.contextInfo ||
    m.message?.[m.mtype]?.contextInfo ||
    null

  const qMsg = ctx?.quotedMessage
  if (!qMsg) return null

  const unwrapped =
    qMsg.ephemeralMessage?.message ||
    qMsg.viewOnceMessage?.message ||
    qMsg.viewOnceMessageV2?.message ||
    qMsg

  if (unwrapped.audioMessage || unwrapped.pttMessage) {
    const audioMsg = unwrapped.audioMessage || unwrapped.pttMessage
    return {
      node: {
        mtype: 'audioMessage',
        msg: audioMsg,
        message: { audioMessage: audioMsg },
        download: null
      },
      kind: 'audio',
      msgObj: proto?.Message?.AudioMessage ? proto.Message.AudioMessage.fromObject(audioMsg) : audioMsg
    }
  }

  if (unwrapped.videoMessage) {
    const videoMsg = unwrapped.videoMessage
    return {
      node: {
        mtype: 'videoMessage',
        msg: videoMsg,
        message: { videoMessage: videoMsg },
        download: null
      },
      kind: 'video',
      msgObj: proto?.Message?.VideoMessage ? proto.Message.VideoMessage.fromObject(videoMsg) : videoMsg
    }
  }

  return null
}

const varint = n => {
  const o = []
  while (n > 127) {
    o.push((n % 128) | 128)
    n = Math.floor(n / 128)
  }
  o.push(n)
  return Buffer.from(o)
}

const ld = (f, body) =>
  Buffer.concat([varint(f * 8 + 2), varint(body.length), body])

const toBuf = async src => {
  if (Buffer.isBuffer(src)) return src
  if (/^https?:\/\//i.test(src)) {
    const r = await fetch(src)
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    return Buffer.from(await r.arrayBuffer())
  }
  if (!existsSync(src)) throw new Error(`File tidak ditemukan: ${src}`)
  return readFile(src)
}

const runFFmpeg = (args, input) => new Promise((resolve, reject) => {
  if (!input || !input.length) {
    return reject(new Error('Input buffer untuk FFmpeg kosong'))
  }
  const p = spawn('ffmpeg', args)
  const out = []
  let err = ''

  p.stdout.on('data', d => out.push(d))
  p.stderr.on('data', d => { err += d })
  p.on('error', reject)
  p.on('close', code => {
    if (code !== 0) return reject(new Error(err.slice(-500) || `FFmpeg exit ${code}`))
    resolve(Buffer.concat(out))
  })

  p.stdin.on('error', () => {})
  p.stdin.end(input)
})

const toOpus = async input => {
  const buf = await runFFmpeg([
    '-v', 'error',
    '-i', 'pipe:0',
    '-vn',
    '-map_metadata', '-1',
    '-c:a', 'libopus',
    '-b:a', '64k',
    '-ar', '48000',
    '-ac', '1',
    '-f', 'ogg',
    'pipe:1'
  ], input)

  return {
    buf,
    mimetype: 'audio/ogg; codecs=opus'
  }
}

const toWebp = input => runFFmpeg([
  '-v', 'error',
  '-i', 'pipe:0',
  '-frames:v', '1',
  '-vf', 'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2',
  '-c:v', 'libwebp',
  '-q:v', '75',
  '-f', 'webp',
  'pipe:1'
], input)

const parseWebp = b => {
  if (
    b.length < 30 ||
    b.toString('ascii', 0, 4) !== 'RIFF' ||
    b.toString('ascii', 8, 12) !== 'WEBP'
  ) throw new Error('Invalid WebP')

  const c = b.toString('ascii', 12, 16)

  if (c === 'VP8 ')
    return {
      width: b.readUInt16LE(26) & 0x3fff,
      height: b.readUInt16LE(28) & 0x3fff,
      isAnimated: false
    }

  if (c === 'VP8L')
    return {
      width: 1 + (b[21] | ((b[22] & 0x3f) << 8)),
      height: 1 + ((b[22] >> 6) | (b[23] << 2) | ((b[24] & 0x0f) << 10)),
      isAnimated: false
    }

  if (c === 'VP8X')
    return {
      width: 1 + b.readUIntLE(24, 3),
      height: 1 + b.readUIntLE(27, 3),
      isAnimated: (b[20] & 2) !== 0
    }

  throw new Error('Unsupported WebP chunk')
}

const HKDF = {
  audio: 'WhatsApp Audio Keys',
  sticker: 'WhatsApp Image Keys'
}

const uploadMedia = async (conn, plain, kind) => {
  const mediaKey = randomBytes(32)
  const k = Buffer.from(
    hkdfSync('sha256', mediaKey, Buffer.alloc(32), HKDF[kind], 112)
  )

  const iv = k.subarray(0, 16)
  const cipher = createCipheriv('aes-256-cbc', k.subarray(16, 48), iv)
  const enc = Buffer.concat([
    cipher.update(plain),
    cipher.final()
  ])

  const mac = createHmac('sha256', k.subarray(48, 80))
    .update(iv)
    .update(enc)
    .digest()
    .subarray(0, 10)

  const file = Buffer.concat([enc, mac])
  const fileEncSha256 = createHash('sha256').update(file).digest()
  const tmp = join(
    tmpdir(),
    `as-${kind}-${randomBytes(8).toString('hex')}.enc`
  )

  await writeFile(tmp, file)

  try {
    const res = await conn.waUploadToServer(tmp, {
      fileEncSha256B64: fileEncSha256.toString('base64'),
      mediaType: kind
    })

    if (!res?.directPath)
      throw new Error(`${kind} upload returned no directPath`)

    return {
      url: res.mediaUrl || `https://mmg.whatsapp.net${res.directPath}`,
      directPath: res.directPath,
      mediaKey,
      fileEncSha256,
      fileSha256: createHash('sha256').update(plain).digest(),
      fileLength: plain.length,
      mediaKeyTimestamp: Math.floor(Date.now() / 1000)
    }
  } finally {
    unlink(tmp).catch(() => {})
  }
}

let handler = async (m, { conn }) => {
  const proto = getProto()
  const quotedMedia = getQuotedMedia(m, proto)
  if (!quotedMedia) {
    return m.reply('Reply pesan audio, VN, atau video terlebih dahulu!')
  }

  const STICKER = join(process.cwd(), 'media', 'menu.jpg')
  const { node: q, kind, msgObj } = quotedMedia

  const rawMedia = typeof q.download === 'function'
    ? await q.download()
    : await conn.downloadM(msgObj, kind)

  if (!rawMedia || !rawMedia.length) {
    throw new Error('Gagal mengunduh media yang di-reply (buffer kosong)')
  }

  const mediaInput = Buffer.from(rawMedia)
  const opus = kind === 'audio' && mediaInput.subarray(0, 4).toString('ascii') === 'OggS'
    ? {
        buf: mediaInput,
        mimetype: 'audio/ogg; codecs=opus'
      }
    : await toOpus(mediaInput)

  const visualInput = kind === 'video' ? mediaInput : await toBuf(STICKER)
  const stickerBuf = await toWebp(visualInput)
  const webp = parseWebp(stickerBuf)

  const [a, s] = await Promise.all([
    uploadMedia(conn, opus.buf, 'audio'),
    uploadMedia(conn, stickerBuf, 'sticker')
  ])

  const mediaDomainInfo = key =>
    ld(74, Buffer.concat([
      Buffer.from([0x08, 0x01]),
      ld(2, key)
    ]))

  const audioBytes = Buffer.concat([
    Buffer.from(proto.Message.AudioMessage.encode(
      proto.Message.AudioMessage.create({
        url: a.url,
        mimetype: opus.mimetype,
        fileSha256: a.fileSha256,
        fileEncSha256: a.fileEncSha256,
        fileLength: a.fileLength,
        mediaKey: a.mediaKey,
        directPath: a.directPath,
        mediaKeyTimestamp: a.mediaKeyTimestamp
      })
    ).finish()),
    ld(17, mediaDomainInfo(a.mediaKey))
  ])

  const stickerBase = Buffer.concat([
    Buffer.from(proto.Message.StickerMessage.encode(
      proto.Message.StickerMessage.create({
        url: s.url,
        fileSha256: s.fileSha256,
        fileEncSha256: s.fileEncSha256,
        mediaKey: s.mediaKey,
        mimetype: 'image/webp',
        height: webp.height,
        width: webp.width,
        directPath: s.directPath,
        fileLength: s.fileLength,
        mediaKeyTimestamp: s.mediaKeyTimestamp,
        isAnimated: webp.isAnimated,
        stickerSentTs: Date.now()
      })
    ).finish()),
    ld(17, Buffer.concat([
      mediaDomainInfo(s.mediaKey),
      ld(82, varint(13001))
    ]))
  ])

  const futureProofBody = ld(
    1,
    ld(26, Buffer.concat([
      stickerBase,
      ld(26, audioBytes)
    ]))
  )

  const RAW = Symbol('rawFields')
  const payload = proto.Message.create({
    messageContextInfo: {
      messageSecret: randomBytes(32)
    }
  })

  payload[RAW] = [[134, futureProofBody]]

  const originalEncode = proto.Message.encode

  proto.Message.encode = function (msg, w) {
    const out = originalEncode.call(this, msg, w)

    if (msg && msg[RAW]) {
      for (const [f, body] of msg[RAW]) {
        out.uint32(f * 8 + 2).bytes(body)
      }
    }

    return out
  }

  let result

  try {
    result = await conn.relayMessage(m.chat, payload, {})
  } finally {
    proto.Message.encode = originalEncode
  }

  const msgId = typeof result === 'string'
    ? result
    : result?.key?.id || result?.messageId || '-'

  await m.reply(
    `✅ Sticker suara terkirim\n` +
    `• Sumber: ${kind}\n` +
    `• Audio: ${opus.mimetype} (${opus.buf.length} bytes)\n` +
    `• Sticker: ${webp.width}x${webp.height} (${stickerBuf.length} bytes)\n` +
    `• ID: ${msgId}`
  )
}

handler.help = ['ss <reply audio/video>']
handler.tags = ['sticker']
handler.command = /^ss$/i
handler.limit = true

module.exports = handler
