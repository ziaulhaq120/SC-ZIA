'use strict';

const axios = require('axios');

const API_URL = 'https://api.azbry.com/api/download/instagram';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

function isExplicitVideoUrl(url) {
	return /\.(mp4|mov|avi|webm|m4v)(\?|#|$)/i.test(url);
}

function isExplicitImageUrl(url) {
	return /\.(jpe?g|png|webp|gif|heic)(\?|#|$)/i.test(url);
}

function detectMediaKind(buf, contentType = '', item = null, itemUrl = '') {
	const ct = String(contentType || '').toLowerCase();
	if (ct.startsWith('image/')) return 'image';
	if (ct.startsWith('video/')) return 'video';

	if (Buffer.isBuffer(buf) && buf.length >= 12) {
		if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image';
		if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'image';
		if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'image';
		if (buf.subarray(0, 6).toString('ascii') === 'GIF87a' || buf.subarray(0, 6).toString('ascii') === 'GIF89a') return 'image';
		if (buf.subarray(4, 8).toString('ascii') === 'ftyp') return 'video';
		if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return 'video';
	}

	if (typeof item === 'object' && item !== null) {
		if (item.type === 'image' || item.kind === 'image') return 'image';
		if (item.type === 'video' || item.kind === 'video') return 'video';
	}

	if (isExplicitImageUrl(itemUrl)) return 'image';
	if (isExplicitVideoUrl(itemUrl)) return 'video';

	return 'image';
}

async function fetchInstagram(url) {
	const baseUrl = global.jereBaseUrl ? `${global.jereBaseUrl}/api/downloader/instagram` : API_URL;
	try {
		const res = await axios.post(
			baseUrl,
			{
				apikey: global.jereApiKey,
				url,
			},
			{
				headers: { 'Content-Type': 'application/json' },
				timeout: 60000,
			}
		);
		return res.data;
	} catch (_) {
		const res = await axios.get(baseUrl, {
			params: { apikey: global.jereApiKey, url },
			timeout: 60000,
			headers: { 'User-Agent': UA },
		});
		return res.data;
	}
}

async function downloadMedia(url) {
	const res = await axios.get(url, {
		responseType: 'arraybuffer',
		timeout: 45000,
		maxContentLength: 100 * 1024 * 1024,
		maxRedirects: 5,
		headers: {
			'User-Agent': UA,
			'Referer': 'https://www.instagram.com/',
			'Accept': '*/*',
		},
	});
	const raw = res?.data;
	const buffer = Buffer.isBuffer(raw) ? raw : Buffer.from(raw || []);
	const contentType = res?.headers?.['content-type'] || '';
	return { buffer, contentType };
}

function collectMediaEntries(data) {
	const entries = [];
	const seen = new Set();

	function pushEntry(url, forcedType = null, rawObj = null) {
		if (typeof url !== 'string') return;
		const clean = url.trim();
		if (!clean || seen.has(clean)) return;
		seen.add(clean);
		entries.push({ url: clean, forcedType, rawObj });
	}

	if (Array.isArray(data?.images)) {
		for (const u of data.images) pushEntry(u, 'image', { type: 'image' });
	}

	if (Array.isArray(data?.videos)) {
		for (const u of data.videos) pushEntry(u, 'video', { type: 'video' });
	}

	const result = data?.result;
	if (result) {
		if (Array.isArray(result?.images)) {
			for (const u of result.images) pushEntry(u, 'image', { type: 'image' });
		}
		if (Array.isArray(result?.videos)) {
			for (const u of result.videos) pushEntry(u, 'video', { type: 'video' });
		}

		const list = Array.isArray(result?.urls)
			? result.urls
			: Array.isArray(result)
				? result
				: [result];

		for (const item of list) {
			if (!item) continue;
			if (typeof item === 'string') {
				pushEntry(item, null, null);
			} else if (typeof item === 'object') {
				const u = item.url || item.downloadUrl || item.download || item.link;
				pushEntry(u, item.type || null, item);
			}
		}
	}

	if (!entries.length && Array.isArray(data?.url)) {
		for (const u of data.url) pushEntry(u, null, null);
	} else if (!entries.length && typeof data?.url === 'string' && data.url.trim()) {
		pushEntry(data.url.trim(), data?.type || null, data);
	}

	return entries;
}

function sleep(ms) {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

let handler = async (m, { conn, args, text, usedPrefix, command }) => {
	const targetUrl = String(text || args?.[0] || '').trim();
	if (!targetUrl) {
		return m.reply(
			`📸 *INSTAGRAM DOWNLOADER*\n\n` +
			`*Format:* ${usedPrefix + command} <link_instagram>\n` +
			`*Contoh:* ${usedPrefix + command} https://www.instagram.com/reel/xxxx`
		);
	}

	if (!/instagram\.com\/(p|reel|reels|tv|stories)\//i.test(targetUrl)) {
		return m.reply('URL Instagram tidak valid!');
	}

	await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {});
	await m.reply('⏳ Memproses media Instagram, mohon tunggu...').catch(() => null);

	try {
		const data = await fetchInstagram(targetUrl);
		if (!data || (!data.status && !data.result && !data.url && !data.images && !data.videos)) {
			throw new Error(data?.error || data?.detail || data?.message || 'Gagal mengambil data Instagram');
		}

		const entries = collectMediaEntries(data);
		if (!entries.length) {
			throw new Error('Tidak ada media ditemukan di link tersebut.');
		}

		for (let i = 0; i < entries.length; i++) {
			const entry = entries[i];
			const caption =
				`📸 *INSTAGRAM DOWNLOADER*\n\n` +
				(entries.length > 1 ? `📎 *${i + 1}/${entries.length}*\n` : '') +
				`✨ *Request by:* ${m.pushName || 'User'}`;

			try {
				const { buffer, contentType } = await downloadMedia(entry.url);
				if (!buffer || buffer.length < 100) {
					throw new Error('File media rusak atau kosong.');
				}

				const kind = detectMediaKind(buffer, contentType, entry.rawObj, entry.url);

				if (kind === 'video') {
					await conn.sendMessage(
						m.chat,
						{
							video: buffer,
							mimetype: 'video/mp4',
							fileName: `instagram_${Date.now()}.mp4`,
							caption,
						},
						{ quoted: i === 0 ? m : undefined }
					);
				} else {
					await conn.sendMessage(
						m.chat,
						{
							image: buffer,
							caption,
						},
						{ quoted: i === 0 ? m : undefined }
					);
				}

				if (i < entries.length - 1) {
					await sleep(1500);
				}
			} catch (_) {
				await conn.sendMessage(
					m.chat,
					{
						text: `⚠️ Gagal mengunduh media ke-${i + 1}.\n\n*Link Langsung:*\n${entry.url}`,
					},
					{ quoted: m }
				);
			}
		}

		await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
	} catch (err) {
		await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
		const reason = err?.message || 'Terjadi kesalahan pada server';
		return m.reply(`❌ *Gagal Instagram:*\n${reason}`);
	}
};

handler.help = ['instagram <url>', 'ig <url>', 'igdl <url>'];
handler.tags = ['downloader'];
handler.command = /^(instagram|igdl|ig|igvideo|igphoto|igreels)$/i;
handler.limit = true;

module.exports = handler;
