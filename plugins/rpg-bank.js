'use strict';

const { AIRich } = require('../lib/messagebuilder.js');

function escapeHtml(str) {
	return String(str ?? '')
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

function formatNum(val) {
	const n = Number(val);
	if (Number.isNaN(n)) return '0';
	return n.toLocaleString('id-ID');
}

function formatMentionName(rawName, jid) {
	const numFallback = String(jid || '').split('@')[0] || 'User';
	const clean = String(rawName || '').trim();
	if (!clean || clean === '[object Object]') return `@${numFallback}`;
	return clean.startsWith('@') ? clean : `@${clean}`;
}

function renderBankVaultArtSvg() {
	return `
<svg class="bkArtSvg" viewBox="0 0 420 128" width="100%" height="128" xmlns="http://www.w3.org/2000/svg" aria-label="Lukisan Bank dan Brankas">
  <rect x="0" y="0" width="420" height="128" fill="#e0f2fe"/>
  <rect x="0" y="96" width="420" height="32" fill="#cbd5e1" stroke="#0b0d12" stroke-width="2.5"/>
  <line x1="0" y1="112" x2="420" y2="112" stroke="#0b0d12" stroke-width="2" stroke-dasharray="10 8"/>

  <polygon points="34,54 128,18 222,54" fill="#ffe600" stroke="#0b0d12" stroke-width="2.5" stroke-linejoin="round"/>
  <rect x="42" y="54" width="172" height="42" fill="#ffffff" stroke="#0b0d12" stroke-width="2.5"/>
  <rect x="54" y="58" width="14" height="38" fill="#f8fafc" stroke="#0b0d12" stroke-width="2"/>
  <rect x="86" y="58" width="14" height="38" fill="#f8fafc" stroke="#0b0d12" stroke-width="2"/>
  <rect x="118" y="58" width="16" height="38" fill="#86efac" stroke="#0b0d12" stroke-width="2"/>
  <rect x="154" y="58" width="14" height="38" fill="#f8fafc" stroke="#0b0d12" stroke-width="2"/>
  <rect x="186" y="58" width="14" height="38" fill="#f8fafc" stroke="#0b0d12" stroke-width="2"/>

  <circle cx="128" cy="39" r="10" fill="#ffffff" stroke="#0b0d12" stroke-width="2"/>
  <text x="128" y="43" text-anchor="middle" font-size="11" font-weight="900" fill="#0b0d12">$</text>

  <rect x="246" y="34" width="140" height="62" rx="8" fill="#d8b4fe" stroke="#0b0d12" stroke-width="2.5"/>
  <circle cx="316" cy="65" r="21" fill="#ffffff" stroke="#0b0d12" stroke-width="2.5"/>
  <circle cx="316" cy="65" r="13" fill="#fde047" stroke="#0b0d12" stroke-width="2"/>
  <line x1="316" y1="52" x2="316" y2="78" stroke="#0b0d12" stroke-width="2"/>
  <line x1="303" y1="65" x2="329" y2="65" stroke="#0b0d12" stroke-width="2"/>
  <circle cx="316" cy="65" r="4" fill="#ff6b6b" stroke="#0b0d12" stroke-width="1.5"/>

  <circle cx="268" cy="84" r="9" fill="#ffe600" stroke="#0b0d12" stroke-width="2"/>
  <circle cx="282" cy="86" r="8" fill="#fde047" stroke="#0b0d12" stroke-width="2"/>
  <text x="268" y="87" text-anchor="middle" font-size="8.5" font-weight="900" fill="#0b0d12">$</text>
</svg>`;
}

function renderBankOfficeArtSvg() {
	return `
<svg class="bkArtSvg" viewBox="0 0 420 116" width="100%" height="116" xmlns="http://www.w3.org/2000/svg" aria-label="Lukisan Kantor Bank Konoha">
  <rect x="0" y="0" width="420" height="116" fill="#fef9c3"/>
  <rect x="0" y="88" width="420" height="28" fill="#86efac" stroke="#0b0d12" stroke-width="2.5"/>

  <!-- Menara Kantor Bank Konoha -->
  <rect x="100" y="14" width="220" height="74" rx="4" fill="#ffffff" stroke="#0b0d12" stroke-width="2.5"/>
  <rect x="110" y="19" width="200" height="19" rx="3" fill="#ffe600" stroke="#0b0d12" stroke-width="2"/>

  <!-- Lambang Konoha + BANK KONOHA di tengah papan kuning -->
  <path d="M164 34.5 L168.5 23.5 C171.2 21.2, 177.5 21.2, 180.2 24.8 L183.5 21.5" fill="none" stroke="#0b0d12" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M164 34.5 L174.5 34.5 C178.8 34.5, 181.2 31.8, 181.2 28.8 C181.2 26.2, 178.6 24.6, 175.8 24.6 C172.8 24.6, 170.8 26.5, 170.8 28.8 C170.8 30.8, 172.5 32.0, 174.4 32.0 C176.0 32.0, 177.0 30.9, 177.0 29.6 C177.0 28.5, 176.1 27.9, 175.1 28.1" fill="none" stroke="#0b0d12" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="188" y="31.8" text-anchor="start" font-size="8.8" font-weight="900" fill="#0b0d12">BANK KONOHA</text>

  <!-- Jendela Kantor -->
  <rect x="128" y="44" width="24" height="14" rx="2" fill="#7dd3fc" stroke="#0b0d12" stroke-width="2"/>
  <rect x="162" y="44" width="24" height="14" rx="2" fill="#7dd3fc" stroke="#0b0d12" stroke-width="2"/>
  <rect x="198" y="44" width="24" height="14" rx="2" fill="#7dd3fc" stroke="#0b0d12" stroke-width="2"/>
  <rect x="234" y="44" width="24" height="14" rx="2" fill="#7dd3fc" stroke="#0b0d12" stroke-width="2"/>
  <rect x="268" y="44" width="24" height="14" rx="2" fill="#7dd3fc" stroke="#0b0d12" stroke-width="2"/>

  <rect x="128" y="64" width="24" height="14" rx="2" fill="#bae6fd" stroke="#0b0d12" stroke-width="2"/>
  <rect x="162" y="64" width="24" height="14" rx="2" fill="#bae6fd" stroke="#0b0d12" stroke-width="2"/>
  <rect x="196" y="62" width="28" height="26" fill="#fca5a5" stroke="#0b0d12" stroke-width="2"/>
  <rect x="234" y="64" width="24" height="14" rx="2" fill="#bae6fd" stroke="#0b0d12" stroke-width="2"/>
  <rect x="268" y="64" width="24" height="14" rx="2" fill="#bae6fd" stroke="#0b0d12" stroke-width="2"/>

  <!-- Pohon Kiri & Kanan -->
  <rect x="52" y="64" width="7" height="24" fill="#d97706" stroke="#0b0d12" stroke-width="2"/>
  <circle cx="55.5" cy="54" r="15" fill="#4ade80" stroke="#0b0d12" stroke-width="2.5"/>

  <rect x="361" y="64" width="7" height="24" fill="#d97706" stroke="#0b0d12" stroke-width="2"/>
  <circle cx="364.5" cy="54" r="15" fill="#4ade80" stroke="#0b0d12" stroke-width="2.5"/>
</svg>`;
}

function buildBankRichHtml({ displayName, role, exp, limit, balance, atm, level, usedPrefix }) {
	const atmCmd = `${usedPrefix}atm`;
	const pullCmd = `${usedPrefix}pull`;
	const vaultSvg = renderBankVaultArtSvg();
	const officeSvg = renderBankOfficeArtSvg();

	const stats = [
		{ label: 'ROLE', value: String(role || 'Beginner'), bg: '#86efac', chip: '#dcfce7' },
		{ label: 'EXP', value: formatNum(exp), bg: '#7dd3fc', chip: '#e0f2fe' },
		{ label: 'LIMIT', value: formatNum(limit), bg: '#d8b4fe', chip: '#f3e8ff' },
		{ label: 'SALDO', value: formatNum(balance), bg: '#fde047', chip: '#fef9c3' },
		{ label: 'LEVEL', value: formatNum(level), bg: '#fdba74', chip: '#ffedd5' },
		{ label: 'ATM', value: formatNum(atm), bg: '#fca5a5', chip: '#fee2e2' },
	];

	const statsHtml = stats
		.map(
			(s) => `
      <div class="bkStat" style="background:${s.chip};">
        <div class="bkStatLbl" style="background:${s.bg};">${escapeHtml(s.label)}</div>
        <div class="bkStatVal">${escapeHtml(s.value)}</div>
      </div>`
		)
		.join('');

	return String.raw`
<style>
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; font-family: 'Segoe UI', Roboto, Arial, sans-serif; }
  html, body { margin: 0; padding: 0; width: 100%; max-width: 100%; overflow-x: hidden; background: transparent; color: #0b0d12; }

  .bkWrap {
    width: 100%;
    max-width: 100%;
    overflow: hidden;
    padding: 9px;
    border-radius: 16px;
    background: #fffdf5;
    border: 3px solid #0b0d12;
    box-shadow: 4px 4px 0px #0b0d12;
    display: flex;
    flex-direction: column;
    gap: 10px;
    transition: background 0.2s ease, color 0.2s ease;
  }
  .bkBanner {
    width: 100%;
    min-width: 0;
    overflow: hidden;
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    justify-content: space-between;
    gap: 5px;
    padding: 7px 8px;
    border-radius: 10px;
    background: #ffe600;
    border: 2.5px solid #0b0d12;
    box-shadow: 3px 3px 0px #0b0d12;
  }
  .bkBrand {
    min-width: 0;
    flex: 1 1 auto;
    font-size: 10px;
    font-weight: 900;
    letter-spacing: 0.3px;
    color: #0b0d12;
    text-transform: uppercase;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .bkThemeBtn {
    font-size: 8.5px;
    font-weight: 900;
    color: #0b0d12;
    background: #ffffff;
    border: 2px solid #0b0d12;
    box-shadow: 2px 2px 0px #0b0d12;
    padding: 2px 6px;
    border-radius: 6px;
    cursor: pointer;
    white-space: nowrap;
    flex: 0 0 auto;
  }
  .bkThemeBtn:active {
    transform: translate(2px, 2px);
    box-shadow: none;
  }

  .bkBankBox {
    position: relative;
    width: 100%;
    border-radius: 12px;
    background: #e0f2fe;
    border: 2.5px solid #0b0d12;
    box-shadow: 3px 3px 0px #0b0d12;
    overflow: hidden;
  }
  .bkArtSvg {
    width: 100%;
    height: auto;
    display: block;
  }
  .bkBankBadge {
    position: absolute;
    left: 8px;
    top: 8px;
    font-size: 8.5px;
    font-weight: 900;
    background: #ffe600;
    color: #0b0d12;
    border: 2px solid #0b0d12;
    box-shadow: 2px 2px 0px #0b0d12;
    border-radius: 6px;
    padding: 2px 6px;
    text-transform: uppercase;
  }

  .bkMidSection {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .bkOfficeBox {
    position: relative;
    width: 100%;
    border-radius: 12px;
    background: #fef9c3;
    border: 2.5px solid #0b0d12;
    box-shadow: 3px 3px 0px #0b0d12;
    overflow: hidden;
  }
  .bkOfficeBadge {
    position: absolute;
    left: 8px;
    top: 8px;
    font-size: 8.5px;
    font-weight: 900;
    background: #7dd3fc;
    color: #0b0d12;
    border: 2px solid #0b0d12;
    box-shadow: 2px 2px 0px #0b0d12;
    border-radius: 6px;
    padding: 2px 6px;
    text-transform: uppercase;
  }
  .bkUserCard {
    width: 100%;
    padding: 8px 10px;
    border-radius: 12px;
    background: #ffffff;
    border: 2.5px solid #0b0d12;
    box-shadow: 3px 3px 0px #0b0d12;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .bkUserInfo {
    min-width: 0;
    flex: 1;
  }
  .bkTag {
    display: inline-block;
    font-size: 8px;
    font-weight: 900;
    background: #86efac;
    color: #0b0d12;
    border: 1.5px solid #0b0d12;
    border-radius: 5px;
    padding: 1px 5px;
    margin-bottom: 3px;
    text-transform: uppercase;
  }
  .bkName {
    font-size: 13px;
    font-weight: 900;
    color: #0b0d12;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .bkGrid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 7px;
  }
  .bkStat {
    border: 2px solid #0b0d12;
    box-shadow: 2.5px 2.5px 0px #0b0d12;
    border-radius: 10px;
    overflow: hidden;
  }
  .bkStatLbl {
    font-size: 8.5px;
    font-weight: 900;
    color: #0b0d12;
    padding: 3px 7px;
    border-bottom: 2px solid #0b0d12;
    letter-spacing: 0.4px;
  }
  .bkStatVal {
    font-size: 11.5px;
    font-weight: 900;
    color: #0b0d12;
    padding: 5px 7px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .bkGuide {
    background: #ffffff;
    border: 2.5px solid #0b0d12;
    box-shadow: 3px 3px 0px #0b0d12;
    border-radius: 12px;
    padding: 8px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .bkGuideTitle {
    font-size: 9.5px;
    font-weight: 900;
    color: #0b0d12;
    text-transform: uppercase;
  }
  .bkCmdRow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    padding: 5px 7px;
    border-radius: 8px;
    background: #f8fafc;
    border: 2px solid #0b0d12;
    font-size: 10px;
    font-weight: 800;
    cursor: pointer;
    width: 100%;
    text-align: left;
    color: #0b0d12;
  }
  .bkCmdRow:active {
    transform: translate(2px, 2px);
    background: #fde047;
  }
  .bkCmdBadge {
    font-size: 8.5px;
    font-weight: 900;
    background: #ffe600;
    border: 1.5px solid #0b0d12;
    border-radius: 5px;
    padding: 1px 5px;
    white-space: nowrap;
    color: #0b0d12;
  }
  .bkToast {
    display: none;
    text-align: center;
    font-size: 9.5px;
    font-weight: 900;
    padding: 5px 8px;
    border-radius: 8px;
    background: #86efac;
    color: #0b0d12;
    border: 2px solid #0b0d12;
    word-break: break-word;
  }
  .bkToast.show {
    display: block;
  }
  .bkFoot {
    text-align: center;
    font-size: 9px;
    font-weight: 900;
    letter-spacing: 0.7px;
    color: #0b0d12;
  }

  .bkWrap.dark {
    background: #11131a;
    color: #f8fafc;
    border-color: #000000;
    box-shadow: 4px 4px 0px #000000;
  }
  .bkWrap.dark .bkBanner {
    background: #facc15;
    border-color: #000000;
    box-shadow: 3px 3px 0px #000000;
  }
  .bkWrap.dark .bkThemeBtn {
    background: #1e2230;
    color: #f8fafc;
    border-color: #000000;
    box-shadow: 2px 2px 0px #000000;
  }
  .bkWrap.dark .bkBankBox,
  .bkWrap.dark .bkOfficeBox,
  .bkWrap.dark .bkUserCard,
  .bkWrap.dark .bkGuide {
    background: #181b26;
    border-color: #000000;
    box-shadow: 3px 3px 0px #000000;
  }
  .bkWrap.dark .bkName,
  .bkWrap.dark .bkGuideTitle {
    color: #f8fafc;
  }
  .bkWrap.dark .bkStat {
    border-color: #000000;
    box-shadow: 2.5px 2.5px 0px #000000;
  }
  .bkWrap.dark .bkStatLbl,
  .bkWrap.dark .bkStatVal {
    color: #0b0d12;
    border-bottom-color: #000000;
  }
  .bkWrap.dark .bkCmdRow {
    background: #1e2332;
    color: #f1f5f9;
    border-color: #000000;
  }
  .bkWrap.dark .bkFoot {
    color: #fde047;
  }
</style>

<div class="bkWrap" id="bkRoot">
  <div class="bkBanner">
    <div class="bkBrand">BANK - USER</div>
    <button type="button" class="bkThemeBtn" id="bkThemeToggle">🌙 GELAP</button>
  </div>

  <div class="bkBankBox">
    <div class="bkBankBadge">BANK &amp; VAULT</div>
    ${vaultSvg}
  </div>

  <div class="bkMidSection">
    <div class="bkOfficeBox">
      <div class="bkOfficeBadge">KANTOR BANK</div>
      ${officeSvg}
    </div>

    <div class="bkUserCard">
      <div class="bkUserInfo">
        <div class="bkTag">NASABAH RPG</div>
        <div class="bkName">${escapeHtml(displayName)}</div>
      </div>
    </div>
  </div>

  <div class="bkGrid">
    ${statsHtml}
  </div>

  <div class="bkGuide">
    <div class="bkGuideTitle">PANDUAN TRANSAKSI (TAP SALIN)</div>
    <button type="button" class="bkCmdRow" data-copy="${escapeHtml(atmCmd)} 1000">
      <span><b>${escapeHtml(atmCmd)} &lt;jumlah&gt;</b> untuk menabung</span>
      <span class="bkCmdBadge">SALIN</span>
    </button>
    <button type="button" class="bkCmdRow" data-copy="${escapeHtml(pullCmd)} 1000">
      <span><b>${escapeHtml(pullCmd)} &lt;jumlah&gt;</b> untuk menarik uang</span>
      <span class="bkCmdBadge">SALIN</span>
    </button>
  </div>

  <div class="bkToast" id="bkToast"></div>
  <div class="bkFoot">ZIA-MULTIDIVICE</div>
</div>

<script>
(function(){
  var root = document.getElementById('bkRoot');
  var btn = document.getElementById('bkThemeToggle');
  var toast = document.getElementById('bkToast');
  var isDark = false;
  var timer = null;

  if (btn && root) {
    btn.addEventListener('click', function(e){
      e.preventDefault();
      e.stopPropagation();
      isDark = !isDark;
      if (isDark) root.classList.add('dark');
      else root.classList.remove('dark');
      btn.textContent = isDark ? '☀️ TERANG' : '🌙 GELAP';
    });
  }

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    if (timer) clearTimeout(timer);
    timer = setTimeout(function(){ toast.classList.remove('show'); }, 2000);
  }

  function execCommandCopy(txt) {
    try {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '0';
      ta.style.width = '2px';
      ta.style.height = '2px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, txt.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) {
      return false;
    }
  }

  function copyCmd(txt, badgeEl) {
    var done = execCommandCopy(txt);
    if (done) {
      if (badgeEl) {
        var prev = badgeEl.textContent;
        badgeEl.textContent = 'TERSALIN';
        setTimeout(function(){ badgeEl.textContent = prev || 'SALIN'; }, 1200);
      }
      showToast('Tersalin: ' + txt);
      return;
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(txt).then(function(){
        if (badgeEl) {
          var prev = badgeEl.textContent;
          badgeEl.textContent = 'TERSALIN';
          setTimeout(function(){ badgeEl.textContent = prev || 'SALIN'; }, 1200);
        }
        showToast('Tersalin: ' + txt);
      }).catch(function(){
        showToast('Clipboard diblokir webview — ketik: ' + txt);
      });
    } else {
      showToast('Clipboard diblokir webview — ketik: ' + txt);
    }
  }

  document.querySelectorAll('.bkCmdRow').forEach(function(row){
    row.addEventListener('click', function(e){
      e.preventDefault();
      e.stopPropagation();
      var val = row.getAttribute('data-copy') || '';
      var badge = row.querySelector('.bkCmdBadge');
      if (val) copyCmd(val, badge);
    });
  });
})();
</script>
`;
}

let handler = async (m, { conn, usedPrefix = '.' }) => {
	try {
		if (!global.db) global.db = { data: { users: {} } };
		if (!global.db.data) global.db.data = { users: {} };
		if (!global.db.data.users) global.db.data.users = {};

		const mentioned = Array.isArray(m.mentionedJid) ? m.mentionedJid : [];
		const target = mentioned[0] || m.sender;

		if (!global.db.data.users[target]) {
			global.db.data.users[target] = {
				exp: 0,
				limit: 10,
				money: 0,
				bank: 0,
				level: 1,
				role: 'Beginner',
				name: '',
			};
		}

		const user = global.db.data.users[target];
		const rawName =
			user.name ||
			(target === m.sender ? (m.pushName || m.name) : '') ||
			'';
		const displayName = formatMentionName(rawName, target);
		const exp = user.exp ?? 0;
		const limit = user.limit ?? 0;
		const balance = user.money ?? 0;
		const atm = user.bank ?? 0;
		const level = user.level ?? 0;
		const role = user.role || 'Beginner';

		const htmlPayload = buildBankRichHtml({
			displayName,
			role,
			exp,
			limit,
			balance,
			atm,
			level,
			usedPrefix,
		});

		const rich = new AIRich(conn, {
			dynamic: true,
			unsupportedTypeAlert: false,
		});

		rich.setContextInfo({ mentionedJid: [target] });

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
			messageText: `BANK - USER (${displayName}) — ZIA-MULTIDIVICE`,
			contextInfo: { mentionedJid: [target] },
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
		console.error('[RPG Bank Rich Error]', err);
		if (typeof m.reply === 'function') {
			await m.reply(`Gagal menampilkan Rich Bank: ${err.message}`);
		}
	}
};

handler.help = ['bank'];
handler.tags = ['rpg', 'rich'];
handler.command = /^bank$/i;
handler.rpg = true;

module.exports = handler;