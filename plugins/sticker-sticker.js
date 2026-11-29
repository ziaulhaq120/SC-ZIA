const {
   randomBytes, createCipheriv, createHmac, createHash, hkdfSync
}
 = require('node:crypto');
 const {
   writeFile, unlink
}
 = require('node:fs/promises');
 const {
   spawn
}
 = require('node:child_process');
 const {
   tmpdir
}
 = require('node:os');
 const {
   join
}
 = require('node:path');
 const getProto = () => {
   for (const pkg of [
    'baileys', '@whiskeysockets/baileys', '@adiwajshing/baileys'
  ]) {
     try {
       const mod = require(pkg);
       if (mod?.proto) return mod.proto;
}
     catch {
}
}
   throw new Error('Proto tidak ditemukan');
};
 const createExifBuffer = (packname, author) => {
   const json = {
     'sticker-pack-id': 'com.zia.md.stickerpack', 'sticker-pack-name': packname || global.packname || 'ZIA-MD', 'sticker-pack-publisher': author || global.author || 'Zia', 'emojis': [
      '⚡'
    ]
};
   const exifAttr = Buffer.from([
    0x49, 0x49, 0x2A, 0x00, 0x08, 0x00, 0x00, 0x00, 0x01, 0x00, 0x41, 0x57, 0x07, 0x00, 0x00, 0x00, 0x00, 0x00, 0x16, 0x00, 0x00, 0x00
  ]);
   const jsonBuff = Buffer.from(JSON.stringify(json), 'utf-8');
   const exif = Buffer.concat([
    exifAttr, jsonBuff
  ]);
   exif.writeUIntLE(jsonBuff.length, 14, 4);
   return exif;
};
 const injectExifToWebp = (webpBuf, packname, author) => {
   if (!Buffer.isBuffer(webpBuf) || webpBuf.length < 12) return webpBuf;
   if (webpBuf.toString('ascii', 0, 4) !== 'RIFF' || webpBuf.toString('ascii', 8, 12) !== 'WEBP') return webpBuf;
   const exifData = createExifBuffer(packname, author);
   const chunkHeader = Buffer.alloc(8);
   chunkHeader.write('EXIF', 0, 4, 'ascii');
   chunkHeader.writeUInt32LE(exifData.length, 4);
   const padding = exifData.length % 2 === 1 ? Buffer.from([
    0x00
  ]) : Buffer.alloc(0);
   const exifChunk = Buffer.concat([
    chunkHeader, exifData, padding
  ]);
   let body = webpBuf.subarray(12);
   const chunks = [
];
   let offset = 0;
   while (offset + 8 <= body.length) {
     const fourCC = body.subarray(offset, offset + 4).toString('ascii');
     const size = body.readUInt32LE(offset + 4);
     const totalChunkSize = 8 + size + (size % 2 === 1 ? 1 : 0);
     if (offset + totalChunkSize > body.length) break;
     if (fourCC !== 'EXIF') chunks.push(body.subarray(offset, offset + totalChunkSize));
     offset += totalChunkSize;
}
   let hasVP8X = chunks.length > 0 && chunks[
    0
  ]
  .subarray(0, 4).toString('ascii') === 'VP8X';
   let width = 512, height = 512, isAnim = false;
   for (const ch of chunks) {
     const id = ch.subarray(0, 4).toString('ascii');
     if (id === 'VP8 ' && ch.length >= 18) {
       width = ch.readUInt16LE(14) & 0x3fff;
       height = ch.readUInt16LE(16) & 0x3fff;
}
     else if (id === 'VP8L' && ch.length >= 13) {
       width = 1 + (ch[
        9
      ]
       | ((ch[
        10
      ]
       & 0x3f) << 8));
       height = 1 + ((ch[
        10
      ]
       >> 6) | (ch[
        11
      ]
       << 2) | ((ch[
        12
      ]
       & 0x0f) << 10));
}
     else if (id === 'VP8X' && ch.length >= 18) {
       isAnim = (ch[
        8
      ]
       & 0x02) !== 0;
       width = 1 + ch.readUIntLE(12, 3);
       height = 1 + ch.readUIntLE(15, 3);
}
}
   if (!hasVP8X) {
     const vp8xHeader = Buffer.alloc(8);
     vp8xHeader.write('VP8X', 0, 4, 'ascii');
     vp8xHeader.writeUInt32LE(10, 4);
     const vp8xPayload = Buffer.alloc(10);
     let flags = 0x08;
     if (isAnim) flags |= 0x02;
     vp8xPayload[
      0
    ]
     = flags;
     vp8xPayload.writeUIntLE(Math.max(0, width - 1), 4, 3);
     vp8xPayload.writeUIntLE(Math.max(0, height - 1), 7, 3);
     chunks.unshift(Buffer.concat([
      vp8xHeader, vp8xPayload
    ]));
}
   else {
     chunks[
      0
    ]
    [
      8
    ]
     = chunks[
      0
    ]
    [
      8
    ]
     | 0x08;
}
   chunks.push(exifChunk);
   body = Buffer.concat(chunks);
   const riffHeader = Buffer.alloc(12);
   riffHeader.write('RIFF', 0, 4, 'ascii');
   riffHeader.writeUInt32LE(4 + body.length, 4);
   riffHeader.write('WEBP', 8, 4, 'ascii');
   return Buffer.concat([
    riffHeader, body
  ]);
};
 const varint = n => {
   const o = [
];
   while (n > 127) {
     o.push((n % 128) | 128);
     n = Math.floor(n / 128);
}
   o.push(n);
   return Buffer.from(o);
};
 const ld = (f, body) => Buffer.concat([
  varint(f * 8 + 2), varint(body.length), body
]);
 const runFFmpegPipe = (args, input) => new Promise((resolve, reject) => {
   if (!Buffer.isBuffer(input) || input.length < 32) return reject(new Error('Input kosong'));
   const p = spawn('ffmpeg', args);
   const out = [
];
   let err = '';
   p.stdout.on('data', d => out.push(d));
   p.stderr.on('data', d => {
     err += d;
});
   p.on('error', reject);
   p.on('close', code => {
     const buf = Buffer.concat(out);
     if (code !== 0 || !buf.length) return reject(new Error(err.slice(-300) || 'FFmpeg exit ' + code));
     resolve(buf);
});
   p.stdin.on('error', () => {
});
   try {
     p.stdin.end(input);
}
   catch (e) {
     reject(e);
}
});
 const runFFmpegFile = async (argsBuilder, input, ext) => {
   const tmpIn = join(tmpdir(), 'zia-f-' + randomBytes(8).toString('hex') + '.' + ext);
   await writeFile(tmpIn, input);
   try {
     return await new Promise((resolve, reject) => {
       const p = spawn('ffmpeg', argsBuilder(tmpIn), {
         stdio: [
          'ignore', 'pipe', 'pipe'
        ]
});
       const out = [
];
       let err = '';
       p.stdout.on('data', d => out.push(d));
       p.stderr.on('data', d => {
         err += d;
});
       p.on('error', reject);
       p.on('close', code => {
         const buf = Buffer.concat(out);
         if (code !== 0 || !buf.length) return reject(new Error(err.slice(-300) || 'FFmpeg exit ' + code));
         resolve(buf);
});
});
}
   finally {
     unlink(tmpIn).catch(() => {
});
}
};
 const toOpus = async (input, duration = 20) => {
   const args = [
    '-v', 'error', '-i', 'pipe:0', '-vn', '-t', String(duration), '-map_metadata', '-1', '-c:a', 'libopus', '-b:a', '48k', '-ar', '48000', '-ac', '1', '-application', 'voip', '-frame_duration', '20', '-f', 'ogg', 'pipe:1'
  ];
   let buf;
   try {
     buf = await runFFmpegPipe(args, input);
}
   catch {
     buf = await runFFmpegFile(f => [
      '-v', 'error', '-err_detect', 'ignore_err', '-i', f, '-vn', '-t', String(duration), '-map_metadata', '-1', '-c:a', 'libopus', '-b:a', '48k', '-ar', '48000', '-ac', '1', '-application', 'voip', '-frame_duration', '20', '-f', 'ogg', 'pipe:1'
    ], input, 'bin');
}
   return {
     buf, mimetype: 'audio/ogg; codecs=opus'
  };
};
 const toWebp = async (input, {
   animated = false, duration = 20
}
 = {
}) => {
   const maxDim = animated ? 384 : 512;
   const scaleFilter = "scale='if(gt(iw,ih)," + maxDim + ",-2)':'if(gt(ih,iw)," + maxDim + ",-2)':flags=lanczos";
   const pipeArgs = animated ? [
    '-v', 'error', '-i', 'pipe:0', '-t', String(duration), '-an', '-vf', 'fps=10,' + scaleFilter, '-loop', '0', '-c:v', 'libwebp_anim', '-lossless', '0', '-q:v', '45', '-compression_level', '4', '-f', 'webp', 'pipe:1'
  ]
   : [
    '-v', 'error', '-i', 'pipe:0', '-frames:v', '1', '-vf', scaleFilter, '-c:v', 'libwebp', '-q:v', '65', '-compression_level', '5', '-f', 'webp', 'pipe:1'
  ];
   try {
     return await runFFmpegPipe(pipeArgs, input);
}
   catch {
     const ext = animated ? 'mp4' : 'img';
     return runFFmpegFile(f => animated ? [
      '-v', 'error', '-err_detect', 'ignore_err', '-i', f, '-t', String(duration), '-an', '-vf', 'fps=10,' + scaleFilter, '-loop', '0', '-c:v', 'libwebp_anim', '-lossless', '0', '-q:v', '45', '-compression_level', '4', '-f', 'webp', 'pipe:1'
    ]
     : [
      '-v', 'error', '-err_detect', 'ignore_err', '-i', f, '-frames:v', '1', '-vf', scaleFilter, '-c:v', 'libwebp', '-q:v', '65', '-compression_level', '5', '-f', 'webp', 'pipe:1'
    ], input, ext);
}
};
 const parseWebp = b => {
   if (!Buffer.isBuffer(b) || b.length < 30 || b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') throw new Error('Invalid WebP');
   const c = b.toString('ascii', 12, 16);
   if (c === 'VP8 ') return {
     width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff, isAnimated: false
  };
   if (c === 'VP8L') return {
     width: 1 + (b[
      21
    ]
     | ((b[
      22
    ]
     & 0x3f) << 8)), height: 1 + ((b[
      22
    ]
     >> 6) | (b[
      23
    ]
     << 2) | ((b[
      24
    ]
     & 0x0f) << 10)), isAnimated: false
  };
   if (c === 'VP8X') return {
     width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3), isAnimated: (b[
      20
    ]
     & 2) !== 0
  };
   throw new Error('Unsupported WebP chunk');
};
 const HKDF = {
   audio: 'WhatsApp Audio Keys', sticker: 'WhatsApp Image Keys'
};
 const uploadMedia = async (conn, plain, kind) => {
   const mediaKey = randomBytes(32);
   const k = Buffer.from(hkdfSync('sha256', mediaKey, Buffer.alloc(32), HKDF[
    kind
  ], 112));
   const iv = k.subarray(0, 16);
   const cipher = createCipheriv('aes-256-cbc', k.subarray(16, 48), iv);
   const enc = Buffer.concat([
    cipher.update(plain), cipher.final()
  ]);
   const mac = createHmac('sha256', k.subarray(48, 80)).update(iv).update(enc).digest().subarray(0, 10);
   const file = Buffer.concat([
    enc, mac
  ]);
   const fileEncSha256 = createHash('sha256').update(file).digest();
   const tmp = join(tmpdir(), 'as-' + kind + '-' + randomBytes(8).toString('hex') + '.enc');
   await writeFile(tmp, file);
   try {
     const res = await conn.waUploadToServer(tmp, {
       fileEncSha256B64: fileEncSha256.toString('base64'), mediaType: kind
    });
     if (!res?.directPath) throw new Error(kind + ' upload no directPath');
     return {
       url: res.mediaUrl || 'https://mmg.whatsapp.net' + res.directPath, directPath: res.directPath, mediaKey, fileEncSha256, fileSha256: createHash('sha256').update(plain).digest(), fileLength: plain.length, mediaKeyTimestamp: Math.floor(Date.now() / 1000)
    };
}
   finally {
     unlink(tmp).catch(() => {
});
}
};
 const resolveAudio = async (m, conn, proto) => {
   const tryExtract = async (msg) => {
     if (!msg) return null;
     const unwrapped = msg.ephemeralMessage?.message || msg.viewOnceMessage?.message || msg.viewOnceMessageV2?.message || msg;
     const am = unwrapped.audioMessage || unwrapped.pttMessage;
     if (am) {
       const obj = proto?.Message?.AudioMessage ? proto.Message.AudioMessage.fromObject(am) : am;
       const buf = await conn.downloadM(obj, 'audio').catch(() => null);
       if (Buffer.isBuffer(buf) && buf.length > 32) return buf;
}
     if (unwrapped.videoMessage) {
       const vm = unwrapped.videoMessage;
       const obj = proto?.Message?.VideoMessage ? proto.Message.VideoMessage.fromObject(vm) : vm;
       const buf = await conn.downloadM(obj, 'video').catch(() => null);
       if (Buffer.isBuffer(buf) && buf.length > 32) return buf;
}
     return null;
};
   const fromSelf = await tryExtract(m.message);
   if (fromSelf) return fromSelf;
   const ctx = m.message?.extendedTextMessage?.contextInfo || m.message?.imageMessage?.contextInfo || m.message?.videoMessage?.contextInfo;
   if (ctx?.quotedMessage) {
     const fromQuote = await tryExtract(ctx.quotedMessage);
     if (fromQuote) return fromQuote;
}
   return null;
};
 let handler = async (m, {
   conn, text, command, usedPrefix
}) => {
   const proto = getProto();
   let q = m.quoted ? m.quoted : m;
   let mime = (q.msg || q).mimetype || '';
   if (!/image|video/.test(mime) && m.quoted) {
     q = m.quoted;
     mime = (q.msg || q).mimetype || '';
}
   const isImage = /image/.test(mime) || Boolean(q.msg?.imageMessage);
   const isVideo = /video/.test(mime) || Boolean(q.msg?.videoMessage);
   if (!isImage && !isVideo) return m.reply('Kirim Gambar/Video Dengan Caption ' + (usedPrefix + command) + '\nDurasi Video Maksimal 20 Detik');
   const media = await q.download();
   if (!Buffer.isBuffer(media) || media.length < 32) return m.reply('Gagal unduh media');
   const audioBuf = await resolveAudio(m, conn, proto);
   const hasAudio = Boolean(audioBuf);
   m.reply(global.stiker_wait || '⏳ Membuat sticker...');
   let targetDuration = 20, stickerBuf;
   try {
     stickerBuf = await toWebp(media, {
       animated: isVideo, duration: targetDuration
    });
     if (isVideo && stickerBuf.length > 1_000_000) {
       targetDuration = 12;
       stickerBuf = await toWebp(media, {
         animated: isVideo, duration: targetDuration
      });
}
}
   catch (err) {
     return m.reply('Gagal proses media: ' + (err.message || err));
}
   if (stickerBuf.length > 1_000_000) return m.reply('Sticker terlalu besar (>1MB), coba video lebih pendek');
   const [
    customPack, customAuthor
  ]
   = String(text || '').split('|').map(v => v.trim());
   const packname = customPack || global.packname || 'ZIA-MD';
   const author = customAuthor || global.author || 'Zia';
   stickerBuf = injectExifToWebp(stickerBuf, packname, author);
   const webp = parseWebp(stickerBuf);
   const isAnimated = isVideo && webp.isAnimated;
   const uploadPromises = [
    uploadMedia(conn, stickerBuf, 'sticker')
  ];
   if (hasAudio) uploadPromises.push(toOpus(audioBuf, targetDuration));
   let results;
   try {
     results = await Promise.all(uploadPromises);
}
   catch (err) {
     if (!hasAudio) return m.reply('Gagal upload sticker: ' + (err.message || err));
     await conn.sendMessage(m.chat, {
       sticker: stickerBuf
    }, {
       quoted: m
    });
     return;
}
   const s = results[
    0
  ];
   let opus = null, a = null;
   if (hasAudio) {
     opus = results[
      1
    ];
     a = await uploadMedia(conn, opus.buf, 'audio');
}
   const mediaDomainInfo = key => ld(74, Buffer.concat([
    Buffer.from([
      0x08, 0x01
    ]), ld(2, key)
  ]));
   const stickerExif = createExifBuffer(packname, author);
   const stickerBase = Buffer.concat([
    Buffer.from(proto.Message.StickerMessage.encode(proto.Message.StickerMessage.create({
       url: s.url, fileSha256: s.fileSha256, fileEncSha256: s.fileEncSha256, mediaKey: s.mediaKey, mimetype: 'image/webp', height: webp.height, width: webp.width, directPath: s.directPath, fileLength: s.fileLength, mediaKeyTimestamp: s.mediaKeyTimestamp, isAnimated, isAvatar: false, isAiSticker: false, isLottie: false, stickerSentTs: Date.now()
    })).finish()), ld(17, Buffer.concat([
      mediaDomainInfo(s.mediaKey), ld(82, varint(13001)), ld(4, stickerExif)
    ]))
  ]);
   let futureProofBody;
   if (hasAudio && a && opus) {
     const audioBytes = Buffer.concat([
      Buffer.from(proto.Message.AudioMessage.encode(proto.Message.AudioMessage.create({
         url: a.url, mimetype: opus.mimetype, fileSha256: a.fileSha256, fileEncSha256: a.fileEncSha256, fileLength: a.fileLength, mediaKey: a.mediaKey, directPath: a.directPath, mediaKeyTimestamp: a.mediaKeyTimestamp, ptt: true
      })).finish()), ld(17, mediaDomainInfo(a.mediaKey))
    ]);
     futureProofBody = ld(1, ld(26, Buffer.concat([
      stickerBase, ld(26, audioBytes)
    ])));
}
   else {
     futureProofBody = ld(1, ld(26, stickerBase));
}
   const RAW = Symbol('rawFields');
   const payload = proto.Message.create({
     messageContextInfo: {
       messageSecret: randomBytes(32), deviceListMetadata: {
}, deviceListMetadataVersion: 2
    }
});
   payload[
    RAW
  ]
   = [
    [
      134, futureProofBody
    ]
  ];
   const originalEncode = proto.Message.encode;
   proto.Message.encode = function (msg, w) {
     const out = originalEncode.call(this, msg, w);
     if (msg && msg[
      RAW
    ]) {
       for (const [
        f, body
      ]
       of msg[
        RAW
      ]) {
         out.uint32(f * 8 + 2).bytes(body);
}
}
     return out;
};
   try {
     const qObj = m?.quoted?.fakeObj || m?.quoted || m;
     const qKey = qObj?.key || m?.key;
     const qId = qKey?.id || m?.quoted?.id || m?.id;
     const qRemoteJid = qKey?.remoteJid || m?.chat;
     const qParticipant = qKey?.participant || m?.quoted?.sender || m?.sender;
     const qMsgContent = qObj?.message || qObj?.msg || m?.message;
     if (qId && qRemoteJid && !payload.contextInfo) {
       payload.contextInfo = {
         stanzaId: String(qId), remoteJid: String(qRemoteJid), ...(qParticipant ? {
           participant: String(qParticipant)
        }
         : {
}), ...(qMsgContent ? {
           quotedMessage: qMsgContent
        }
         : {
})
      };
}
     await conn.relayMessage(m.chat, payload, {
       quoted: m
    });
}
   finally {
     proto.Message.encode = originalEncode;
}
};
 handler.help = [
  's', 'sticker'
];
 handler.tags = [
  'sticker'
];
 handler.command = /^(s|sticker)$/i;
 handler.limit = true;
 module.exports = handler;

