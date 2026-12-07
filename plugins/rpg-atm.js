'use strict';

const { AIRich } = require('../lib/messagebuilder.js');

const moneymins = 1;
const moneyplus = 1;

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

function parseAmount(rawSuffix, args, maxPool, unitRate) {
	const suffix = String(rawSuffix || '').trim();
	const rate = Math.max(1, unitRate || 1);
	let count = 1;

	if (suffix) {
		if (/^all$/i.test(suffix)) {
			count = Math.floor((Number(maxPool) || 0) / rate);
		} else {
			count = parseInt(suffix, 10);
		}
	} else if (args && args[0] !== undefined) {
		if (/^all$/i.test(String(args[0]))) {
			count = Math.floor((Number(maxPool) || 0) / rate);
		} else {
			count = parseInt(args[0], 10);
		}
	}

	if (!count || Number.isNaN(count)) count = 1;
	return Math.max(1, count);
}

function buildReceiptRichHtml({
	modeLabel,
	txCode,
	statusOk,
	headline,
	subline,
	deltaPrimary,
	deltaSecondary,
	moneyAfter,
	bankAfter,
}) {
	const statusBg = statusOk ? '#86efac' : '#fca5a5';
	const statusText = statusOk ? 'BERHASIL' : 'GAGAL';

	return String.raw`
<style>
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; font-family: 'Courier New', Courier, monospace; }
  html, body { margin: 0; padding: 0; width: 100%; max-width: 100%; overflow-x: hidden; background: transparent; color: #0b0d12; }

  .rcWrap {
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
    gap: 9px;
    transition: background 0.2s ease, color 0.2s ease;
  }
  .rcTopBar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    padding: 7px 8px;
    border-radius: 10px;
    background: #ffe600;
    border: 2.5px solid #0b0d12;
    box-shadow: 3px 3px 0px #0b0d12;
  }
  .rcTopTitle {
    font-family: 'Segoe UI', Roboto, Arial, sans-serif;
    font-size: 10px;
    font-weight: 900;
    color: #0b0d12;
    text-transform: uppercase;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .rcThemeBtn {
    font-family: 'Segoe UI', Roboto, Arial, sans-serif;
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
    flex-shrink: 0;
  }
  .rcThemeBtn:active {
    transform: translate(2px, 2px);
    box-shadow: none;
  }

  /* Kertas Struk */
  .rcPaper {
    background: #ffffff;
    border: 2.5px solid #0b0d12;
    box-shadow: 3px 3px 0px #0b0d12;
    border-radius: 10px;
    padding: 10px;
    display: flex;
    flex-direction: column;
    gap: 7px;
  }
  .rcPaperHead {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }
  .rcStore {
    font-size: 11px;
    font-weight: 900;
    color: #0b0d12;
    letter-spacing: 0.5px;
  }
  .rcBadge {
    font-size: 8.5px;
    font-weight: 900;
    background: ${statusBg};
    color: #0b0d12;
    border: 2px solid #0b0d12;
    border-radius: 5px;
    padding: 1px 6px;
  }
  .rcMeta {
    font-size: 9px;
    font-weight: 700;
    color: #334155;
    display: flex;
    justify-content: space-between;
    gap: 6px;
  }
  .rcDash {
    border-top: 2px dashed #0b0d12;
    margin: 2px 0;
  }
  .rcHeadline {
    font-size: 11.5px;
    font-weight: 900;
    color: #0b0d12;
    line-height: 1.35;
  }
  .rcSubline {
    font-size: 10px;
    font-weight: 800;
    color: #1e293b;
    line-height: 1.35;
  }
  .rcDeltaBox {
    background: #fef9c3;
    border: 2px solid #0b0d12;
    border-radius: 8px;
    padding: 7px 8px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 10.5px;
    font-weight: 900;
    color: #0b0d12;
  }
  .rcBalRow {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 10px;
    font-weight: 900;
    padding: 4px 6px;
    border-radius: 6px;
    background: #f8fafc;
    border: 1.5px solid #0b0d12;
    color: #0b0d12;
  }
  .rcZigzag {
    text-align: center;
    font-size: 10px;
    font-weight: 900;
    letter-spacing: 2px;
    color: #0b0d12;
    user-select: none;
  }
  .rcFoot {
    font-family: 'Segoe UI', Roboto, Arial, sans-serif;
    text-align: center;
    font-size: 9px;
    font-weight: 900;
    letter-spacing: 0.7px;
    color: #0b0d12;
  }

  .rcWrap.dark {
    background: #11131a;
    color: #f8fafc;
    border-color: #000000;
    box-shadow: 4px 4px 0px #000000;
  }
  .rcWrap.dark .rcTopBar {
    background: #facc15;
    border-color: #000000;
    box-shadow: 3px 3px 0px #000000;
  }
  .rcWrap.dark .rcThemeBtn {
    background: #1e2230;
    color: #f8fafc;
    border-color: #000000;
    box-shadow: 2px 2px 0px #000000;
  }
  .rcWrap.dark .rcPaper {
    background: #181b26;
    border-color: #000000;
    box-shadow: 3px 3px 0px #000000;
  }
  .rcWrap.dark .rcStore,
  .rcWrap.dark .rcHeadline {
    color: #f8fafc;
  }
  .rcWrap.dark .rcMeta,
  .rcWrap.dark .rcSubline {
    color: #cbd5e1;
  }
  .rcWrap.dark .rcDash {
    border-top-color: #475569;
  }
  .rcWrap.dark .rcDeltaBox {
    background: #252b3d;
    color: #fde047;
    border-color: #000000;
  }
  .rcWrap.dark .rcBalRow {
    background: #1e2332;
    color: #f8fafc;
    border-color: #000000;
  }
  .rcWrap.dark .rcZigzag {
    color: #94a3b8;
  }
  .rcWrap.dark .rcFoot {
    color: #fde047;
  }
</style>

<div class="rcWrap" id="rcRoot">
  <div class="rcTopBar">
    <div class="rcTopTitle">STRUK • ${escapeHtml(modeLabel)}</div>
    <button type="button" class="rcThemeBtn" id="rcThemeToggle">🌙 GELAP</button>
  </div>

  <div class="rcPaper">
    <div class="rcPaperHead">
      <div class="rcStore">BANK KONOHA RECEIPT</div>
      <div class="rcBadge">${escapeHtml(statusText)}</div>
    </div>
    <div class="rcMeta">
      <span>NO: ${escapeHtml(txCode)}</span>
      <span>RPG WALLET</span>
    </div>
    <div class="rcDash"></div>
    <div class="rcHeadline">${escapeHtml(headline)}</div>
    <div class="rcSubline">${escapeHtml(subline)}</div>
    <div class="rcDeltaBox">
      <div>${escapeHtml(deltaPrimary)}</div>
      <div>${escapeHtml(deltaSecondary)}</div>
    </div>
    <div class="rcDash"></div>
    <div class="rcBalRow">
      <span>MONEY</span>
      <span>${escapeHtml(formatNum(moneyAfter))}</span>
    </div>
    <div class="rcBalRow">
      <span>ATM / BANK</span>
      <span>${escapeHtml(formatNum(bankAfter))}</span>
    </div>
    <div class="rcZigzag">/\\/\\/\\/\\/\\/\\/\\/\\/\\/\\/</div>
  </div>

  <div class="rcFoot">ZIA-MULTIDIVICE</div>
</div>

<script>
(function(){
  var root = document.getElementById('rcRoot');
  var btn = document.getElementById('rcThemeToggle');
  var isDark = false;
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
})();
</script>
`;
}

let handler = async (m, { conn, command, args }) => {
	try {
		if (!global.db) global.db = { data: { users: {} } };
		if (!global.db.data) global.db.data = { users: {} };
		if (!global.db.data.users) global.db.data.users = {};

		if (!global.db.data.users[m.sender]) {
			global.db.data.users[m.sender] = {
				exp: 0,
				limit: 10,
				money: 0,
				bank: 0,
				level: 1,
				role: 'Beginner',
			};
		}

		const user = global.db.data.users[m.sender];
		user.money = Number(user.money) || 0;
		user.bank = Number(user.bank) || 0;

		const isPull = /^pull/i.test(command);
		const isAtm = /^atm/i.test(command);

		let modeLabel = 'ATM / PULL';
		let statusOk = false;
		let headline = '';
		let subline = '';
		let deltaPrimary = '';
		let deltaSecondary = '';
		let plainText = '';

		if (isPull) {
			modeLabel = 'TARIK ATM (PULL)';
			const rawSuffix = String(command).replace(/^pull/i, '');
			const count = parseAmount(rawSuffix, args, user.bank, moneymins);
			const needed = moneymins * count;

			if (user.bank >= needed) {
				user.bank -= needed;
				user.money += count;
				statusOk = true;
				headline = 'PENARIKAN TUNAI BERHASIL';
				subline = 'Saldo ATM berhasil ditarik ke Money';
				deltaPrimary = `🚩 -${needed} ATM`;
				deltaSecondary = `+ ${count} Money`;
				plainText = `🚩 -${needed} ATM\n+ ${count} Money`;
			} else {
				statusOk = false;
				headline = 'SALDO ATM TIDAK CUKUP';
				subline = 'Penarikan dibatalkan karena saldo ATM kurang';
				deltaPrimary = `🚩 ATM you are left ${count} !!`;
				deltaSecondary = `Sisa ATM: ${user.bank}`;
				plainText = `🚩 ATM you are left ${count} !!`;
			}
		} else if (isAtm) {
			modeLabel = 'NABUNG ATM (ATM)';
			const rawSuffix = String(command).replace(/^atm/i, '');
			const count = parseAmount(rawSuffix, args, user.money, moneyplus);
			const needed = moneyplus * count;

			if (user.money >= needed) {
				user.money -= needed;
				user.bank += count;
				statusOk = true;
				headline = 'SETORAN TABUNGAN BERHASIL';
				subline = 'Money berhasil ditabung ke saldo ATM';
				deltaPrimary = `🚩 -${needed} Money`;
				deltaSecondary = `+ ${count} ATM`;
				plainText = `🚩 -${needed} Money\n+ ${count} ATM`;
			} else {
				statusOk = false;
				headline = 'MONEY TIDAK CUKUP';
				subline = 'Setoran dibatalkan karena Money kurang';
				deltaPrimary = `🚩 Money not enough to save ${count} ATM`;
				deltaSecondary = `Sisa Money: ${user.money}`;
				plainText = `🚩 Money not enough to save ${count} ATM`;
			}
		}

		const txCode = `TRX-${Date.now().toString().slice(-6)}`;
		const htmlPayload = buildReceiptRichHtml({
			modeLabel,
			txCode,
			statusOk,
			headline,
			subline,
			deltaPrimary,
			deltaSecondary,
			moneyAfter: user.money,
			bankAfter: user.bank,
		});

		const rich = new AIRich(conn, {
			dynamic: true,
			unsupportedTypeAlert: false,
		});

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
			messageText: `${plainText} — ZIA-MULTIDIVICE`,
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
		console.error('[RPG ATM/Pull Rich Error]', err);
		if (typeof m.reply === 'function') {
			await m.reply(`Gagal memproses transaksi Rich: ${err.message}`);
		}
	}
};

handler.help = ['pull *<amount>*', 'pullall', 'atm *<amount>*', 'atmall'];
handler.tags = ['rpg', 'rich'];
handler.command = /^(pull([0-9]+)|pull|pullall|atm([0-9]+)|atm|atmall)$/i;
handler.owner = false;
handler.mods = false;
handler.premium = false;
handler.group = false;
handler.private = false;
handler.limit = true;
handler.admin = false;
handler.botAdmin = false;
handler.rpg = true;

handler.fail = null;
handler.exp = 0;

module.exports = handler;