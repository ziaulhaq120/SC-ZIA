const crypto = require("node:crypto");
const fs = require("node:fs");
const { downloadContentFromMessage } = require("@adiwajshing/baileys");

function extractInviteCode(link) {
  if (!link) return null;
  const match = link.match(/chat\.whatsapp\.com\/([a-zA-Z0-9]+)/);
  return match ? match[1] : null;
}

async function getGroupJidFromInvite(conn, inviteCode) {
  try {
    const response = await conn.query({
      tag: "iq",
      attrs: {
        type: "get",
        xmlns: "w:g2",
        to: "@g.us"
      },
      content: [{ tag: "invite", attrs: { code: inviteCode } }]
    });

    if (response && response.content && response.content[0]) {
      const groupAttr = response.content[0].attrs;
      return groupAttr.jid || `${groupAttr.id}@g.us`;
    }
    return null;
  } catch {
    return null;
  }
}

async function joinGroup(conn, inviteCode) {
  try {
    return await conn.groupAcceptInvite(inviteCode);
  } catch {
    return null;
  }
}

async function groupStatus(conn, jid, content) {
  const { backgroundColor } = content;
  delete content.backgroundColor;

  const Baileys = require("@adiwajshing/baileys");

  const inside = await Baileys.generateWAMessageContent(content, {
    upload: conn.waUploadToServer,
    backgroundColor
  });

  const messageSecret = crypto.randomBytes(32);

  const msg = Baileys.generateWAMessageFromContent(
    jid,
    {
      messageContextInfo: {
        messageSecret
      },
      groupStatusMessageV2: {
        message: {
          ...inside,
          messageContextInfo: {
            messageSecret
          }
        }
      }
    },
    {}
  );

  await conn.relayMessage(jid, msg.message, {
    messageId: msg.key.id
  });
  return msg;
}

function unwrapMsg(mObj) {
  return (
    mObj?.ephemeralMessage?.message ||
    mObj?.viewOnceMessage?.message ||
    mObj?.viewOnceMessageV2?.message ||
    mObj?.viewOnceMessageV2Extension?.message ||
    mObj
  );
}

async function streamToBuffer(stream) {
  if (!stream) return null;
  if (Buffer.isBuffer(stream)) return stream.length ? stream : null;
  if (stream instanceof Uint8Array || stream instanceof ArrayBuffer) {
    const b = Buffer.from(stream);
    return b.length ? b : null;
  }
  if (typeof stream?.[Symbol.asyncIterator] === "function") {
    const chunks = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    const buf = Buffer.concat(chunks);
    return buf.length ? buf : null;
  }
  return null;
}

function resolveKindFromMimeOrMsg(src, mime) {
  const u = unwrapMsg(src?.message || src?.msg || src);
  if (/^image\//i.test(mime) || u?.imageMessage) return "image";
  if (/^video\//i.test(mime) || u?.videoMessage) return "video";
  if (/^audio\//i.test(mime) || u?.audioMessage || u?.pttMessage) return "audio";
  return null;
}

async function downloadFromSource(src, forcedKind) {
  if (!src) return null;
  if (typeof src === "string") {
    if (/^https?:\/\//i.test(src)) {
      const fetchFn = typeof globalThis.fetch === "function" ? globalThis.fetch : require("node-fetch");
      const res = await fetchFn(src);
      if (!res.ok) return null;
      const buf = Buffer.from(await res.arrayBuffer());
      return buf.length ? { buffer: buf, mimetype: res.headers.get("content-type") || "", ptt: false, kind: forcedKind || "audio" } : null;
    }
    if (fs.existsSync(src)) {
      const buf = fs.readFileSync(src);
      return buf.length ? { buffer: buf, mimetype: "", ptt: false, kind: forcedKind || "audio" } : null;
    }
    return null;
  }

  if (typeof src !== "object") return null;
  const mime = String((src.msg || src).mimetype || "");
  const kind = forcedKind || resolveKindFromMimeOrMsg(src, mime);
  if (!kind) return null;

  const u = unwrapMsg(src.message || src.msg || src) || {};
  const mediaObj = u.imageMessage || u.videoMessage || u.audioMessage || u.pttMessage || src.msg || src;
  const isPtt = Boolean(u.pttMessage || mediaObj?.ptt || src?.mtype === "pttMessage");
  const resolvedMime = String(mediaObj?.mimetype || mime || "");

  if (typeof src.download === "function") {
    const buf = await streamToBuffer(await src.download().catch(() => null));
    if (buf) return { buffer: buf, mimetype: resolvedMime, ptt: isPtt, kind };
  }

  if (mediaObj && typeof mediaObj === "object" && (mediaObj.url || mediaObj.directPath || mediaObj.mediaKey)) {
    const dlTypes = kind === "audio" ? ["audio", "ptt"] : [kind];
    for (const t of dlTypes) {
      const stream = await downloadContentFromMessage(mediaObj, t).catch(() => null);
      const buf = await streamToBuffer(stream);
      if (buf) return { buffer: buf, mimetype: resolvedMime, ptt: isPtt, kind };
    }
  }

  return null;
}

const handler = async (m, { conn, prefix = ".", command, args }) => {
  let targetGroupLink = "";
  let forcedKind = "";
  let directRef = "";
  let sendAsChat = false;
  const captionParts = [];

  for (let i = 0; i < args.length; i++) {
    const tok = args[i];
    if (/^--chat$/i.test(tok)) {
      sendAsChat = true;
      continue;
    }
    if (/^--(audio|vn|video|image|img)$/i.test(tok)) {
      const mode = tok.replace(/^--/i, "").toLowerCase();
      forcedKind = mode === "vn" ? "audio" : mode === "img" ? "image" : mode;
      if (args[i + 1] && (/^https?:\/\//i.test(args[i + 1]) || fs.existsSync(args[i + 1]))) {
        directRef = args[i + 1];
        i++;
      }
      continue;
    }
    if (tok.includes("chat.whatsapp.com") && !targetGroupLink) {
      targetGroupLink = tok;
      continue;
    }
    captionParts.push(tok);
  }

  const caption = captionParts.join(" ").trim();

  try {
    const q = m.quoted ? m.quoted : m;
    const candidates = [];
    if (directRef) candidates.push(directRef);
    candidates.push(q, m);
    if (conn?.__lastMsgByChat instanceof Map) {
      candidates.push(...(conn.__lastMsgByChat.get(m.chat) || []));
    }
    if (conn?.__recentMediaCache instanceof Map) {
      const cached = [
        ...(conn.__recentMediaCache.get(m.chat) || []),
        ...Array.from(conn.__recentMediaCache.values()).flat()
      ];
      for (const entry of cached) {
        if (Date.now() - entry.ts <= 15 * 60 * 1000) {
          candidates.push(entry.raw, entry.serialized);
        }
      }
    }

    let picked = null;
    for (const cand of candidates.filter(Boolean)) {
      const res = await downloadFromSource(cand, forcedKind || null);
      if (res && res.buffer && (!forcedKind || res.kind === forcedKind)) {
        picked = res;
        break;
      }
    }

    if (!picked && !caption && !targetGroupLink) {
      return m.reply(
        `Cara penggunaan:\n` +
          `${prefix}${command} [link_grup] [teks]\n` +
          `${prefix}${command} [link_grup] (reply / kirim video, audio, atau image)\n` +
          `${prefix}${command} [link_grup] --chat (kirim langsung ke chat grup)`
      );
    }

    let targetJid = m.chat;
    let groupInfo = { subject: "Grup saat ini" };

    if (targetGroupLink) {
      const inviteCode = extractInviteCode(targetGroupLink);
      if (!inviteCode) return m.reply("Link grup tidak valid");

      let groupJid = await getGroupJidFromInvite(conn, inviteCode);
      if (!groupJid) {
        const joined = await joinGroup(conn, inviteCode);
        if (joined) {
          groupJid = joined;
        } else {
          return m.reply("Gagal bergabung ke grup");
        }
      }

      targetJid = groupJid;
      try {
        groupInfo = await conn.groupMetadata(targetJid);
      } catch {
        groupInfo = { subject: "Grup tujuan" };
      }
    }

    let payload = {};
    let mediaType = "";

    if (picked?.kind === "image") {
      payload = { image: picked.buffer, caption };
      mediaType = "Gambar";
    } else if (picked?.kind === "video") {
      payload = { video: picked.buffer, caption };
      mediaType = "Video";
    } else if (picked?.kind === "audio") {
      payload = {
        audio: picked.buffer,
        mimetype: picked.mimetype || (picked.ptt ? "audio/ogg; codecs=opus" : "audio/mpeg"),
        ptt: picked.ptt
      };
      mediaType = picked.ptt ? "Voice Note" : "Audio";
    } else if (caption) {
      payload = { text: caption };
      mediaType = "Teks";
    } else {
      return m.reply("Tidak ada media atau teks");
    }

    if (sendAsChat) {
      await conn.sendMessage(targetJid, payload);
    } else {
      await groupStatus(conn, targetJid, payload);
    }

    await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
    await m.reply(
      `✅ Berhasil kirim ${sendAsChat ? "pesan grup" : "status grup"}!\n📁 Tipe: ${mediaType}\n👥 Grup: ${groupInfo.subject || targetJid}`
    );
  } catch (err) {
    console.error("Error:", err);
    m.reply("❌ Gagal: " + (err.message || err));
  }
};

handler.command = /^(upswgc|swgc|swgrup)$/i;
handler.help = ["upswgc"];
handler.tags = ["group"];
handler.limit = true;

module.exports = handler;
