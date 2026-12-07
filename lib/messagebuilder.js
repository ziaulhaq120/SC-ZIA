'use strict';

const VERSION = '4.7';
const crypto = require('crypto');
const { PassThrough, Readable } = require('stream');

let sharp = null;
try { sharp = require('sharp'); } catch {}

let ffmpeg = null;
try { ffmpeg = require('fluent-ffmpeg'); } catch {}

function resolveBaileys() {
	for (const name of ['@adiwajshing/baileys', '@rexxhayanasi/elaina-baileys', '@whiskeysockets/baileys', 'baileys']) {
		try { return require(name); } catch {}
	}
	throw new Error('Baileys package not found');
}

const { generateWAMessageFromContent, prepareWAMessageMedia, generateMessageIDV2 } = resolveBaileys();

const fetchFn = typeof globalThis.fetch === 'function'
	? globalThis.fetch.bind(globalThis)
	: async (url, options) => {
			const axios = require('axios');
			const res = await axios({ url, ...(options || {}), responseType: 'arraybuffer' });
			return { ok: res.status >= 200 && res.status < 300, status: res.status, arrayBuffer: async () => res.data };
		};

function extractIE(text, { extract = true, hyperlink = true, citation = true, latex = true } = {}) {
	if (!extract) return { text, ie: [], inline_entities: [] };
	const createIE = (type, ie) => {
		if (type == 'hyperlink') return { key: ie.key, metadata: { display_name: ie.text, is_trusted: ie.is_trusted, url: ie.url, __typename: 'GenAIInlineLinkItem' } };
		if (type == 'citation') return { key: ie.key, metadata: { reference_id: ie.reference_id, reference_url: ie.url, reference_title: ie.url, reference_display_name: ie.url, sources: [], __typename: 'GenAISearchCitationItem' } };
		if (type == 'latex') return { key: ie.key, metadata: { latex_expression: ie.text, latex_image: { url: ie.url, width: Number(ie.width) || 100, height: Number(ie.height) || 100 }, font_height: Number(ie.font_height) || 83.333333333333, padding: Number(ie.padding) || 15, __typename: 'GenAILatexItem' } };
	};
	let ie = [], inline_entities = [], result = '', last = 0, citation_index = 1, hyperlink_index = 0, latex_index = 0, stack = [];
	for (let i = 0; i < text.length; i++) {
		if (text[i] == '[' && text[i - 1] != '\\') stack.push(i);
		else if (text[i] == ']' && (text[i + 1] == '(' || text[i + 1] == '<')) {
			let start = stack.pop();
			if (start == null) continue;
			let open = text[i + 1], close = open == '(' ? ')' : '>', type = open == '(' ? 'link' : 'latex', end = i + 2, depth = 1;
			while (end < text.length && depth) { if (text[end] == open && text[end - 1] != '\\') depth++; else if (text[end] == close && text[end - 1] != '\\') depth--; end++; }
			if (depth) continue;
			let raw = text.slice(start + 1, i).trim(), url = text.slice(i + 2, end - 1).trim(), key, tag, data;
			if (type == 'latex') { if (!latex) continue; let [txt = '', width = null, height = null, font_height = null, padding = null] = raw.split('|'); key = 'NIXEL_LATEX_' + (latex_index++); tag = '{{' + key + '}}' + (txt || 'image') + '{{/' + key + '}}'; data = { type: 'latex', ie: { key, text: txt, url, width, height, font_height, padding } }; }
			else if (raw) { if (!hyperlink) continue; const trusted = !url.startsWith('!'); if (!trusted) url = url.slice(1); key = 'NIXEL_HYPERLINK_' + (hyperlink_index++); tag = '{{' + key + '}}' + url + '{{/' + key + '}}'; data = { type: 'hyperlink', ie: { key, text: raw, url, is_trusted: trusted } }; }
			else { if (!citation) continue; key = 'NIXEL_CITATION_' + (citation_index - 1); tag = '{{' + key + '}}' + url + '{{/' + key + '}}'; data = { type: 'citation', ie: { reference_id: citation_index++, key, text: '', url } }; }
			result += text.slice(last, start) + tag; last = end; ie.push(data);
			const entity = createIE(data.type, data.ie);
			if (entity) inline_entities.push(entity);
			i = end - 1;
		}
	}
	result += text.slice(last);
	return { text: result, ie, inline_entities };
}

async function waitAllPromises(input) {
	const isPromise = (v) => v && typeof v.then === 'function';
	const isObject = (v) => v && typeof v === 'object';
	const deep = async (v) => {
		if (isPromise(v)) return deep(await v);
		if (Array.isArray(v)) return Promise.all(v.map(deep));
		if (isObject(v)) { const entries = await Promise.all(Object.entries(v).map(async ([k, val]) => [k, await deep(val)])); return Object.fromEntries(entries); }
		return v;
	};
	return deep(await input);
}

class AIRichError extends Error { constructor(message, code, meta = {}) { super(message); this.name = 'AIRichError'; this.code = code; Object.assign(this, meta); } }
class ItemNotFoundError extends AIRichError { constructor(id, availableIds = []) { super('Item id "' + id + '" not found', 'ITEM_NOT_FOUND', { id, availableIds }); this.name = 'ItemNotFoundError'; } }
class DuplicateIdError extends AIRichError { constructor(id) { super('Item id "' + id + '" already exists', 'DUPLICATE_ID', { id }); this.name = 'DuplicateIdError'; } }
class InvalidTargetError extends AIRichError { constructor(message, meta = {}) { super(message, 'INVALID_TARGET', meta); this.name = 'InvalidTargetError'; } }
class ContentValidationError extends AIRichError { constructor(message, meta = {}) { super(message, 'CONTENT_VALIDATION', meta); this.name = 'ContentValidationError'; } }

class Toolkit {
	constructor() {}
	static extractIE(text, opts = {}) { return extractIE(text, opts); }
	static async resize(buffer, x, y, fit = 'cover') { if (!sharp) return buffer; return await sharp(buffer).resize(x, y, { fit, position: 'center', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer(); }
	static async waitAllPromises(input) { return await waitAllPromises(input); }
	static async fetchBuffer(url, options = {}, { silent = true } = {}) { try { const r = await fetchFn(url, options); if (!r.ok) throw new Error('HTTP ' + r.status); return Buffer.from(await r.arrayBuffer()); } catch (e) { if (silent) return Buffer.alloc(0); throw e; } }
	static async toUrl(_client, path, mediaType = 'document') { if (!path) throw new Error('Url or buffer needed'); const media = await prepareWAMessageMedia({ [mediaType]: Buffer.isBuffer(path) ? path : { url: path } }, { upload: _client.waUploadToServer, jid: '@newsletter' }); return Object.values(media)[0]?.url; }
	static async resolveMedia(_client, media, mediaType = 'image', { resolveUrl = false, resolveWAUrl = false, result = 'url', resize = false, width = 300, height = 300 } = {}) {
		const isUrl = (str) => /^https?:\/\/.+/i.test(str), isWAUrl = (str) => /^https?:\/\/[^/]*\.whatsapp\.net\//i.test(str);
		if (Array.isArray(media)) return Promise.all(media.map((item) => Toolkit.resolveMedia(_client, item, mediaType, { resolveUrl, resolveWAUrl, result, resize, width, height })));
		const originalIsBuffer = Buffer.isBuffer(media);
		if (typeof media === 'string' && isUrl(media)) { if (result === 'url' && !resolveUrl && !resolveWAUrl) return media; media = await Toolkit.fetchBuffer(media, {}, { silent: true }); }
		if (typeof media === 'string' && !isUrl(media)) media = Buffer.from(media, 'base64');
		if (!Buffer.isBuffer(media) || !media.length) return;
		if (resize) media = await Toolkit.resize(media, width, height);
		if (result === 'buffer') return media;
		if (result === 'base64') return media.toString('base64');
		return Toolkit.toUrl(_client, media, mediaType);
	}
	static getMp4Duration(buffer) { try { if (!Buffer.isBuffer(buffer) || buffer.length < 8) return 0; let offset = 0; while (offset < buffer.length - 8) { const size = buffer.readUInt32BE(offset); if (size < 8 || offset + size > buffer.length) return 0; const type = buffer.toString('ascii', offset + 4, offset + 8); if (type === 'moov') { let moovOffset = offset + 8; const moovEnd = offset + size; while (moovOffset < moovEnd - 8) { const childSize = buffer.readUInt32BE(moovOffset); if (childSize < 8 || moovOffset + childSize > moovEnd) return 0; const childType = buffer.toString('ascii', moovOffset + 4, moovOffset + 8); if (childType === 'mvhd') { const v = buffer.readUInt8(moovOffset + 8); if (v === 0) { const ts = buffer.readUInt32BE(moovOffset + 20), dur = buffer.readUInt32BE(moovOffset + 24); return ts ? dur / ts : 0; } if (v === 1) { const ts = buffer.readUInt32BE(moovOffset + 32), dur = Number(buffer.readBigUInt64BE(moovOffset + 36)); return ts ? dur / ts : 0; } } moovOffset += childSize; } } offset += size; } return 0; } catch { return 0; } }
	static getMp4Preview(videoBuffer, { time, result = 'buffer', resize = true, width = 300, height = 300, silent = true } = {}) { return new Promise((resolve) => { if (!ffmpeg || !Buffer.isBuffer(videoBuffer) || !videoBuffer.length) return resolve(result === 'base64' ? '' : Buffer.alloc(0)); const inS = new Readable({ read() {} }); inS.push(videoBuffer); inS.push(null); const outS = new PassThrough(), chunks = []; outS.on('data', (c) => chunks.push(c)); outS.on('end', async () => { let out = Buffer.concat(chunks); if (!out.length) return resolve(result === 'base64' ? '' : Buffer.alloc(0)); if (resize) out = await Toolkit.resize(out, width, height); resolve(result === 'base64' ? out.toString('base64') : out); }); outS.on('error', () => resolve(result === 'base64' ? '' : Buffer.alloc(0))); const t = time ?? Math.min(Toolkit.getMp4Duration(videoBuffer) * 0.2, 10); ffmpeg(inS).outputOptions(['-ss ' + t, '-vframes 1', '-vcodec png', '-f image2pipe']).on('error', () => resolve(result === 'base64' ? '' : Buffer.alloc(0))).pipe(outS, { end: true }); }); }
	static stringifyEscaped(obj) { return JSON.stringify(obj).replace(/[\u007f-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')); }
}

class BaseBuilder { constructor() { this._title = ''; this._subtitle = ''; this._body = ''; this._footer = ''; this._contextInfo = {}; this._extraPayload = {}; } setTitle(v) { this._title = String(v); return this; } setSubtitle(v) { this._subtitle = String(v); return this; } setBody(v) { this._body = String(v); return this; } setFooter(v) { this._footer = String(v); return this; } setContextInfo(o) { this._contextInfo = o || {}; return this; } addPayload(o) { Object.assign(this._extraPayload, o || {}); return this; } }

class AIRich extends BaseBuilder {
	#client;
	constructor(client, { dynamic = true, unsupportedTypeAlert = true } = {}) {
		if (!client) throw new Error('Socket is required');
		super();
		this.#client = client;
		this._contextInfo = {};
		this._nodes = [];
		this._idIndex = new Map();
		this._unsupportedTypeAlert = !!unsupportedTypeAlert;
		this._dynamic = !!dynamic;
		this._responseId = crypto.randomUUID();
		this._botResponseId = crypto.randomUUID();
		this._lastMessageKey = null;
	}
	refreshResponseId() { this._responseId = crypto.randomUUID(); return this; }
	refreshBotResponseId() { this._botResponseId = crypto.randomUUID(); return this; }
	createAlert(type) { return this._unsupportedTypeAlert ? { messageType: 2, messageText: '[ UNSUPPORTED_TYPE - ' + type + ']' } : undefined; }
	_addContent(section, submessage, { id, replace, insertAt } = {}) {
		const sections = Array.isArray(section) ? section : [section];
		const submessages = submessage == null ? [] : (Array.isArray(submessage) ? submessage : [submessage]);
		for (let i = 0; i < sections.length; i++) {
			const node = { id: i === 0 ? (id ?? null) : null, section: sections[i], submessage: submessages.length === 1 ? submessages[0] : submessages[i] };
			if (node.id) this._idIndex.set(node.id, node);
			this._nodes.push(node);
		}
		return this;
	}
	addSection(section, opts = {}) { return this._addContent(section, undefined, opts); }
	addText(text, { hyperlink = true, citation = true, latex = true, id, replace, insertAt } = {}) {
		const { text: extractedText, inline_entities } = extractIE(String(text), { hyperlink, citation, latex });
		const section = AIRich.newLayout('Single', { text: extractedText, ...(inline_entities.length && { inline_entities }), __typename: 'GenAIMarkdownTextUXPrimitive' });
		return this._addContent(section, [{ messageType: 2, messageText: String(text) }], { id, replace, insertAt });
	}
	async build(jid, { bypassDownload = true, forwarded = true, notification = false, includesUnifiedResponse = true, includesSubmessages = true, quoted, quotedParticipant, messageId, ...options } = {}) {
		const forward = forwarded ? { forwardingScore: 1, isForwarded: true, forwardedAiBotMessageInfo: { botJid: '867051314767696@bot' }, forwardOrigin: 4 } : {};
		const qObj = quoted ? { stanzaId: quoted?.key?.id || quoted?.id, participant: quotedParticipant || quoted?.key?.participant || quoted?.participant || quoted?.key?.remoteJid, quotedType: 0, quotedMessage: typeof quoted === 'object' && quoted !== null ? (quoted.message ?? quoted) : undefined } : {};
		const sections = this._footer ? [...(await waitAllPromises(this._sections)), AIRich.newLayout('Single', { text: this._footer, __typename: 'GenAIMetadataTextPrimitive' })] : [...(await waitAllPromises(this._sections))];
		if (this._dynamic) { this.refreshResponseId(); this.refreshBotResponseId(); }
		return generateWAMessageFromContent(jid, {
			messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2, botMetadata: { messageDisclaimerText: this._title, verificationMetadata: AIRich.generateVerificationMetadata(), botResponseId: this._botResponseId } },
			...this._extraPayload,
			botForwardedMessage: { message: { richResponseMessage: { messageType: 1, submessages: includesSubmessages ? await waitAllPromises(this._submessages) : [], unifiedResponse: { data: includesUnifiedResponse ? Buffer.from(Toolkit.stringifyEscaped({ response_id: this._responseId, sections })).toString('base64') : '' }, contextInfo: { ...forward, ...qObj, ...this._contextInfo } } } }
		}, { messageId: messageId || generateMessageIDV2(), ...options });
	}
	async buildEdit(targetJid, targetId, { msg, messageId, ...options } = {}) {
		if (!msg) msg = (await this.build(targetJid, options)).message;
		return generateWAMessageFromContent(targetJid, { botForwardedMessage: { message: { protocolMessage: { key: { remoteJid: targetJid, fromMe: true, id: targetId }, type: 14, editedMessage: msg } } } }, { messageId: messageId || generateMessageIDV2(), ...options });
	}
	async sendEdit(jid, id, { msg, messageId, additionalNodes = [], ...options } = {}) {
		jid = jid ?? this._lastMessageKey?.remoteJid;
		id = id ?? this._lastMessageKey?.id;
		const msgEdit = await this.buildEdit(jid, id, { msg, messageId: messageId || generateMessageIDV2(), ...options });
		await this.#client.relayMessage(jid, msgEdit.message, { messageId: msgEdit.key.id, additionalNodes });
		return msgEdit;
	}
	async send(jid, { bypassDownload = true, forwarded = true, notification = false, includesUnifiedResponse = true, includesSubmessages = true, messageId, additionalNodes = [], ...options } = {}) {
		const msg = await this.build(jid, { forwarded, notification, includesUnifiedResponse, includesSubmessages, messageId, ...options });
		await this.#client.relayMessage(msg.key.remoteJid, msg.message, { messageId: msg.key.id, additionalNodes, ...options });
		if (includesUnifiedResponse && bypassDownload) await this.sendEdit(jid, msg.key.id, { msg: msg.message });
		this._lastMessageKey = msg.key;
		return msg;
	}
	static generateVerificationMetadata() {
		const sigMat = Buffer.from('NIXEL.MessageBuilderV' + VERSION + '-VerificationSignature.Metadata');
		const certMat = Buffer.from('NIXEL.MessageBuilderV' + VERSION + '-CertificateChain.Metadata');
		const signature = Buffer.concat([sigMat, crypto.randomBytes(Math.max(0, 64 - sigMat.length))]).toString('base64');
		const certificateChain = [Buffer.concat([certMat, crypto.randomBytes(Math.max(0, 684 - certMat.length))]).toString('base64'), Buffer.concat([certMat, crypto.randomBytes(Math.max(0, 892 - certMat.length))]).toString('base64')];
		return { proofs: [{ version: 1, useCase: 1, signature, certificateChain }] };
	}
	static newLayout(name, data, extra = {}) { return { ...extra, view_model: { [Array.isArray(data) ? 'primitives' : 'primitive']: data, __typename: 'GenAI' + name + 'LayoutViewModel' } }; }
	get _sections() { return this._nodes.filter((n) => n.section !== null).map((n) => n.section); }
	get _submessages() { return this._nodes.filter((n) => n.submessage !== null).map((n) => n.submessage); }
}

module.exports = { VERSION, AIRich, Toolkit };
