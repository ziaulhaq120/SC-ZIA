'use strict';

const { AIRich } = require('../lib/messagebuilder.js');

function extractValidName(val) {
	if (!val) return '';
	if (typeof val === 'string') {
		const s = val.trim();
		if (!s || s === '[object Object]') return '';
		return s;
	}
	if (typeof val === 'object') {
		const candidate =
			val.name ||
			val.notify ||
			val.verifiedName ||
			val.pushName ||
			val.subject ||
			val.username ||
			'';
		return extractValidName(candidate);
	}
	return '';
}

function escapeHtml(str) {
	return String(str ?? '')
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

function isUserJid(jid) {
	if (typeof jid !== 'string') return false;
	if (jid.endsWith('@g.us') || jid.endsWith('@newsletter') || jid.endsWith('@broadcast')) {
		return false;
	}
	return jid.endsWith('@s.whatsapp.net') || jid.endsWith('@lid');
}

function sort(property, ascending = true) {
	if (property) return (...args) => args[ascending & 1][property] - args[!ascending & 1][property];
	return (...args) => args[ascending & 1] - args[!ascending & 1];
}

function toNumber(property, _default = 0) {
	if (property) {
		return (a) => ({
			...a,
			[property]: a[property] === undefined || Number.isNaN(Number(a[property])) ? _default : Number(a[property]),
		});
	}
	return (a) => (a === undefined || Number.isNaN(Number(a)) ? _default : Number(a));
}

function enumGetKey(a) {
	return a.jid;
}

function renderCardHtml({ id, title, accentBg, valColor, rank, total, rows }) {
	const listHtml = rows
		.map((r, idx) => {
			const topClass = idx === 0 ? ' r1' : idx === 1 ? ' r2' : idx === 2 ? ' r3' : '';
			const displayUser = r.cleanName
				? `@${escapeHtml(r.cleanName)}`
				: `@${escapeHtml(r.numPart)}`;
			return `
      <div class="nbRow">
        <div class="nbRank${topClass}">#${idx + 1}</div>
        <div class="nbUser">${displayUser}</div>
        <div class="nbVal" style="background:${escapeHtml(valColor)};">${escapeHtml(r.valText)}</div>
      </div>`;
		})
		.join('');

	return `
<div class="nbCard" data-card="${escapeHtml(id)}">
  <div class="nbHead" style="background:${escapeHtml(accentBg)};">
    <div class="nbTitle">${escapeHtml(title)}</div>
    <div class="nbMe">KAMU: <b>#${rank}</b>/${total}</div>
  </div>
  <div class="nbStage">
    <button type="button" class="nbCornerBtn nbCornerTop" data-target="${escapeHtml(id)}" data-dir="-1" aria-label="Scroll Atas">▲</button>
    <div class="nbBody" id="${escapeHtml(id)}">
      ${listHtml || '<div class="nbEmpty">BELUM ADA DATA</div>'}
    </div>
    <button type="button" class="nbCornerBtn nbCornerBot" data-target="${escapeHtml(id)}" data-dir="1" aria-label="Scroll Bawah">▼</button>
  </div>
</div>`;
}

function buildLeaderboardHtml({ totalUsers, cardsHtml }) {
	return String.raw`
<style>
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; font-family: 'Segoe UI', Roboto, Arial, sans-serif; }
  html, body { margin: 0; padding: 0; width: 100%; background: transparent; color: #0b0d12; }

  .nbWrap {
    width: 100%;
    padding: 10px;
    border-radius: 16px;
    background: #fffdf5;
    border: 3px solid #0b0d12;
    box-shadow: 5px 5px 0px #0b0d12;
    display: flex;
    flex-direction: column;
    gap: 11px;
    transition: background 0.2s ease, color 0.2s ease;
  }
  .nbBanner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    padding: 8px 10px;
    border-radius: 10px;
    background: #ffe600;
    border: 2.5px solid #0b0d12;
    box-shadow: 3px 3px 0px #0b0d12;
  }
  .nbBrand {
    font-size: 12px;
    font-weight: 900;
    letter-spacing: 0.5px;
    color: #0b0d12;
    text-transform: uppercase;
    white-space: nowrap;
  }
  .nbBannerRight {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }
  .nbThemeBtn {
    font-size: 9.5px;
    font-weight: 900;
    color: #0b0d12;
    background: #ffffff;
    border: 2px solid #0b0d12;
    box-shadow: 2px 2px 0px #0b0d12;
    padding: 3px 7px;
    border-radius: 6px;
    cursor: pointer;
    white-space: nowrap;
  }
  .nbThemeBtn:active {
    transform: translate(2px, 2px);
    box-shadow: none;
  }
  .nbSub {
    font-size: 9.5px;
    font-weight: 900;
    color: #0b0d12;
    background: #ffffff;
    border: 2px solid #0b0d12;
    box-shadow: 2px 2px 0px #0b0d12;
    padding: 3px 7px;
    border-radius: 6px;
    white-space: nowrap;
  }
  .nbCard {
    background: #ffffff;
    border: 2.5px solid #0b0d12;
    box-shadow: 4px 4px 0px #0b0d12;
    border-radius: 12px;
    overflow: hidden;
  }
  .nbHead {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    padding: 8px 10px;
    border-bottom: 2.5px solid #0b0d12;
  }
  .nbTitle {
    font-size: 11.5px;
    font-weight: 900;
    color: #0b0d12;
    text-transform: uppercase;
    white-space: nowrap;
  }
  .nbMe {
    font-size: 10px;
    font-weight: 800;
    color: #0b0d12;
    background: #ffffff;
    border: 2px solid #0b0d12;
    padding: 2px 6px;
    border-radius: 6px;
    white-space: nowrap;
  }
  .nbMe b {
    font-weight: 900;
  }
  .nbStage {
    position: relative;
    background: #f8fafc;
  }
  .nbCornerBtn {
    position: absolute;
    right: 7px;
    z-index: 3;
    width: 24px;
    height: 24px;
    border-radius: 7px;
    border: 2px solid #0b0d12;
    box-shadow: 2px 2px 0px #0b0d12;
    background: #ffe600;
    color: #0b0d12;
    font-size: 10px;
    font-weight: 900;
    line-height: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
  }
  .nbCornerTop {
    top: 6px;
  }
  .nbCornerBot {
    bottom: 6px;
  }
  .nbCornerBtn:active {
    transform: translate(2px, 2px);
    box-shadow: none;
    background: #ff6b6b;
  }
  .nbBody {
    max-height: 250px;
    overflow-y: auto;
    padding: 7px 38px 7px 8px;
    display: flex;
    flex-direction: column;
    gap: 5px;
    scroll-behavior: smooth;
  }
  .nbRow {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 5px 7px;
    border-radius: 8px;
    background: #ffffff;
    border: 2px solid #0b0d12;
    box-shadow: 2px 2px 0px #0b0d12;
    font-size: 11px;
    flex-shrink: 0;
  }
  .nbRank {
    min-width: 28px;
    font-weight: 900;
    color: #0b0d12;
    background: #e2e8f0;
    border: 1.5px solid #0b0d12;
    border-radius: 5px;
    padding: 1px 4px;
    text-align: center;
    font-size: 10px;
  }
  .nbRank.r1 { background: #ffe600; }
  .nbRank.r2 { background: #7dd3fc; }
  .nbRank.r3 { background: #fdba74; }
  .nbUser {
    flex: 1;
    min-width: 0;
    font-weight: 800;
    color: #0b0d12;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .nbVal {
    font-weight: 900;
    color: #0b0d12;
    border: 1.5px solid #0b0d12;
    border-radius: 6px;
    padding: 2px 6px;
    font-size: 10px;
    white-space: nowrap;
  }
  .nbEmpty {
    text-align: center;
    padding: 10px;
    font-size: 11px;
    font-weight: 800;
    color: #334155;
  }
  .nbFoot {
    text-align: center;
    font-size: 9.5px;
    font-weight: 800;
    line-height: 1.45;
    color: #0b0d12;
    background: #f1f5f9;
    border: 2px solid #0b0d12;
    border-radius: 9px;
    padding: 6px 8px;
  }
  .nbFootBrand {
    display: block;
    margin-top: 2px;
    font-weight: 900;
    letter-spacing: 0.8px;
    color: #0b0d12;
  }

  .nbWrap.dark {
    background: #11131a;
    color: #f8fafc;
    border-color: #000000;
    box-shadow: 5px 5px 0px #000000;
  }
  .nbWrap.dark .nbBanner {
    background: #facc15;
    border-color: #000000;
    box-shadow: 3px 3px 0px #000000;
  }
  .nbWrap.dark .nbThemeBtn,
  .nbWrap.dark .nbSub {
    background: #1e2230;
    color: #f8fafc;
    border-color: #000000;
    box-shadow: 2px 2px 0px #000000;
  }
  .nbWrap.dark .nbCard {
    background: #181b26;
    border-color: #000000;
    box-shadow: 4px 4px 0px #000000;
  }
  .nbWrap.dark .nbHead {
    border-bottom-color: #000000;
  }
  .nbWrap.dark .nbMe {
    background: #11131a;
    color: #f8fafc;
    border-color: #000000;
  }
  .nbWrap.dark .nbStage {
    background: #12151e;
  }
  .nbWrap.dark .nbCornerBtn {
    background: #252b3d;
    color: #fde047;
    border-color: #000000;
    box-shadow: 2px 2px 0px #000000;
  }
  .nbWrap.dark .nbRow {
    background: #1e2332;
    border-color: #000000;
    box-shadow: 2px 2px 0px #000000;
  }
  .nbWrap.dark .nbUser {
    color: #f1f5f9;
  }
  .nbWrap.dark .nbRank {
    background: #2b3246;
    color: #f8fafc;
    border-color: #000000;
  }
  .nbWrap.dark .nbRank.r1 { background: #eab308; color: #0b0d12; }
  .nbWrap.dark .nbRank.r2 { background: #38bdf8; color: #0b0d12; }
  .nbWrap.dark .nbRank.r3 { background: #fb923c; color: #0b0d12; }
  .nbWrap.dark .nbVal {
    color: #0b0d12;
    border-color: #000000;
  }
  .nbWrap.dark .nbEmpty {
    color: #94a3b8;
  }
  .nbWrap.dark .nbFoot {
    background: #181b26;
    color: #cbd5e1;
    border-color: #000000;
  }
  .nbWrap.dark .nbFootBrand {
    color: #fde047;
  }
</style>

<div class="nbWrap" id="nbRoot">
  <div class="nbBanner">
    <div class="nbBrand">RPG LEADERBOARD</div>
    <div class="nbBannerRight">
      <button type="button" class="nbThemeBtn" id="nbThemeToggle" aria-label="Ganti Gelap atau Terang">🌙 GELAP</button>
      <div class="nbSub">ALL (${totalUsers})</div>
    </div>
  </div>
  ${cardsHtml}
  <div class="nbFoot">
    Tap ▲ sudut atas &amp; ▼ sudut bawah tiap kotak sampai #${totalUsers}
    <span class="nbFootBrand">ZIA-MULTIDIVICE</span>
  </div>
</div>

<script>
(function(){
  var root = document.getElementById('nbRoot');
  var themeBtn = document.getElementById('nbThemeToggle');
  var isDark = false;

  function syncThemeBtn() {
    if (!themeBtn) return;
    themeBtn.textContent = isDark ? '☀️ TERANG' : '🌙 GELAP';
  }

  if (themeBtn && root) {
    themeBtn.addEventListener('click', function(e){
      e.preventDefault();
      e.stopPropagation();
      isDark = !isDark;
      if (isDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      syncThemeBtn();
    });
  }

  var buttons = document.querySelectorAll('.nbCornerBtn');
  buttons.forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.preventDefault();
      e.stopPropagation();
      var targetId = btn.getAttribute('data-target');
      var dir = Number(btn.getAttribute('data-dir') || 1);
      var box = document.getElementById(targetId);
      if (!box) return;
      var step = Math.max(120, Math.round(box.clientHeight * 0.75));
      box.scrollTop = box.scrollTop + (dir * step);
    });
  });
})();
</script>
`;
}

let handler = async (m, { conn, args, participants = [] }) => {
	const dbUsers = global.db?.data?.users || {};
	const users = Object.entries(dbUsers)
		.filter(([key, value]) => isUserJid(key) && value && typeof value === 'object')
		.map(([key, value]) => ({
			...value,
			jid: key,
		}));

	const sortedExp = [...users].map(toNumber('exp')).sort(sort('exp'));
	const sortedLim = [...users].map(toNumber('limit')).sort(sort('limit'));
	const sortedLevel = [...users].map(toNumber('level')).sort(sort('level'));
	const sortedMoney = [...users].map(toNumber('money')).sort(sort('money'));
	const sortedBank = [...users].map(toNumber('bank')).sort(sort('bank'));

	const usersExp = sortedExp.map(enumGetKey);
	const usersLim = sortedLim.map(enumGetKey);
	const usersLevel = sortedLevel.map(enumGetKey);
	const usersMoney = sortedMoney.map(enumGetKey);
	const usersBank = sortedBank.map(enumGetKey);

	const maxLimit =
		args[0] && args[0].length > 0
			? Math.max(parseInt(args[0], 10) || users.length, 1)
			: users.length;

	const participantMap = new Map();
	if (Array.isArray(participants)) {
		for (const p of participants) {
			const pName = extractValidName(p?.name || p?.notify);
			if (!pName) continue;
			if (p?.id && isUserJid(p.id)) participantMap.set(p.id, pName);
			if (p?.jid && isUserJid(p.jid)) participantMap.set(p.jid, pName);
		}
	}

	const infoCache = new Map();
	async function resolveUserInfo(jid) {
		if (!jid) return { numPart: 'user', cleanName: '', mentionJid: null };
		if (infoCache.has(jid)) return infoCache.get(jid);

		const numPart = String(jid).split('@')[0];
		const u = dbUsers[jid] || {};

		let waName = '';
		try {
			if (typeof conn?.getName === 'function') {
				waName = extractValidName(await conn.getName(jid));
			}
		} catch {}

		const partName = participantMap.get(jid) || '';
		const dbName = extractValidName(u.name || u.pushName);

		const candidates = [partName, waName, dbName].filter((n) => {
			if (!n) return false;
			if (/^\+?\d[\d\s-]{5,}$/.test(n)) return false;
			if (n === numPart) return false;
			return true;
		});

		const info = {
			numPart,
			cleanName: candidates[0] || '',
			mentionJid: isUserJid(jid) ? jid : null,
		};
		infoCache.set(jid, info);
		return info;
	}

	const mentionedSet = new Set();

	async function collectRows(list, fieldKey, suffixText) {
		const sliced = list.slice(0, maxLimit);
		return Promise.all(
			sliced.map(async (item) => {
				const jid = item.jid;
				const val = item[fieldKey] ?? 0;
				const info = await resolveUserInfo(jid);
				if (info.mentionJid) mentionedSet.add(info.mentionJid);
				return {
					numPart: info.numPart,
					cleanName: info.cleanName,
					valText: `${val} ${suffixText}`,
				};
			})
		);
	}

	const [expRows, limRows, levelRows, moneyRows, bankRows] = await Promise.all([
		collectRows(sortedExp, 'exp', 'Exp'),
		collectRows(sortedLim, 'limit', 'Limit'),
		collectRows(sortedLevel, 'level', 'Level'),
		collectRows(sortedMoney, 'money', 'Money'),
		collectRows(sortedBank, 'bank', 'Bank'),
	]);

	const totalUsers = users.length;
	const cardsHtml = [
		renderCardHtml({
			id: 'lbBoxExp',
			title: `XP Leaderboard (${totalUsers})`,
			accentBg: '#7dd3fc',
			valColor: '#e0f2fe',
			rank: usersExp.indexOf(m.sender) + 1,
			total: totalUsers,
			rows: expRows,
		}),
		renderCardHtml({
			id: 'lbBoxLim',
			title: `Limit Leaderboard (${totalUsers})`,
			accentBg: '#86efac',
			valColor: '#dcfce7',
			rank: usersLim.indexOf(m.sender) + 1,
			total: totalUsers,
			rows: limRows,
		}),
		renderCardHtml({
			id: 'lbBoxLevel',
			title: `Level Leaderboard (${totalUsers})`,
			accentBg: '#fde047',
			valColor: '#fef9c3',
			rank: usersLevel.indexOf(m.sender) + 1,
			total: totalUsers,
			rows: levelRows,
		}),
		renderCardHtml({
			id: 'lbBoxMoney',
			title: `Money Leaderboard (${totalUsers})`,
			accentBg: '#fca5a5',
			valColor: '#fee2e2',
			rank: usersMoney.indexOf(m.sender) + 1,
			total: totalUsers,
			rows: moneyRows,
		}),
		renderCardHtml({
			id: 'lbBoxBank',
			title: `Bank Leaderboard (${totalUsers})`,
			accentBg: '#d8b4fe',
			valColor: '#f3e8ff',
			rank: usersBank.indexOf(m.sender) + 1,
			total: totalUsers,
			rows: bankRows,
		}),
	].join('');

	const htmlPayload = buildLeaderboardHtml({ totalUsers, cardsHtml });
	const mentionedJid = Array.from(mentionedSet);

	try {
		const rich = new AIRich(conn, {
			dynamic: true,
			unsupportedTypeAlert: false,
		});

		if (mentionedJid.length) {
			rich.setContextInfo({ mentionedJid });
		}

		const section = {
			view_model: {
				primitive: {
					__typename: 'GenAIaeacdsnwHtmlPrimitive',
					payload: htmlPayload,
					trusted_sources: [],
				},
				__typename: 'GenAISingleLayoutViewModel',
			},
		};

		const submessage = {
			messageType: 2,
			messageText: `RPG Leaderboard (${totalUsers}) — ZIA-MULTIDIVICE`,
			...(mentionedJid.length ? { contextInfo: { mentionedJid } } : {}),
		};

		rich._addContent(section, submessage);

		await rich.send(m.chat, {
			quoted: m,
			includesUnifiedResponse: true,
			includesSubmessages: true,
			forwarded: true,
			notification: false,
		});
	} catch (err) {
		console.error('[RPG Leaderboard2 Rich Error]', err);
		if (typeof m.reply === 'function') {
			await m.reply(`Gagal menampilkan Rich Leaderboard: ${err.message}`);
		}
	}
};

handler.help = ['leaderboard <jumlah user>', 'lb2 <jumlah user>'];
handler.tags = ['info', 'rich'];
handler.command = /^(leaderboard|lb)$/i;
handler.owner = false;
handler.mods = false;
handler.premium = false;
handler.group = true;
handler.private = false;

handler.admin = false;
handler.botAdmin = false;
handler.rpg = true;

handler.fail = null;
handler.exp = 0;

module.exports = handler;