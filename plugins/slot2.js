'use strict';

const fs = require('fs');
const path = require('path');
const { AIRich } = require('../lib/messagebuilder.js');

const DB_PATH = '/home/container/database.json';
const DEFAULT_BALANCE = 10000;

function formatNum(n) {
	return Number(n || 0).toLocaleString('en-US');
}

function ensureDbDir() {
	const dir = path.dirname(DB_PATH);
	if (!fs.existsSync(dir)) {
		fs.mkdirSync(dir, { recursive: true });
	}
}

function readDb() {
	ensureDbDir();
	if (!fs.existsSync(DB_PATH)) {
		const initial = { slot2: {} };
		fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
		return initial;
	}
	try {
		const raw = fs.readFileSync(DB_PATH, 'utf8');
		const parsed = JSON.parse(raw || '{}');
		if (!parsed || typeof parsed !== 'object') return { slot2: {} };
		if (!parsed.slot2 || typeof parsed.slot2 !== 'object') parsed.slot2 = {};
		return parsed;
	} catch (e) {
		return { slot2: {} };
	}
}

function writeDb(data) {
	ensureDbDir();
	fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function getUserBalance(userId) {
	const key = String(userId || 'default_user');
	const db = readDb();
	if (typeof db.slot2[key] !== 'number' || Number.isNaN(db.slot2[key])) {
		db.slot2[key] = DEFAULT_BALANCE;
		writeDb(db);
	}
	return db.slot2[key];
}

function setUserBalance(userId, amount) {
	const key = String(userId || 'default_user');
	const db = readDb();
	const safeAmount = Math.max(0, Math.floor(Number(amount) || 0));
	db.slot2[key] = safeAmount;
	writeDb(db);
	return db.slot2[key];
}

function buildHtml(initialBalance, userId) {
	const safeBal = Math.max(0, Math.floor(Number(initialBalance) || DEFAULT_BALANCE));
	const safeUserId = String(userId || 'default_user').replace(/</g, '&lt;').replace(/>/g, '&gt;');

	return `<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;user-select:none}
body{margin:0;background:#090a10;font-family:'Segoe UI',Roboto,Arial,sans-serif;color:#eee;touch-action:manipulation;}
.wrap{width:100%;max-width:480px;margin:auto;padding:8px;}
.box{background:linear-gradient(180deg,#161826 0%,#0f1019 100%);border:1.5px solid #2b2f45;border-radius:16px;overflow:hidden;box-shadow:0 12px 36px rgba(0,0,0,.9)}
.box.fs-mode{border-color:#ffd32a;box-shadow:0 0 26px rgba(255,211,42,.4);}
.head{padding:11px 14px;border-bottom:1px solid #25293d;display:flex;justify-content:space-between;align-items:center;background:#191c2c;}
.title-group{display:flex;flex-direction:column;}
.title{font-size:15px;font-weight:900;letter-spacing:1px;color:#ffd32a;text-transform:uppercase;}
.subtitle{font-size:8px;color:#ffa801;letter-spacing:.7px;font-weight:bold;}
.right-head{display:flex;align-items:center;gap:8px;}
.sound-btn{background:#22263b;border:1px solid #ffd32a;border-radius:8px;padding:5px 8px;font-size:11px;font-weight:bold;color:#ffd32a;cursor:pointer;}
.scorebox{display:flex;text-align:right;}
.score-item{display:flex;flex-direction:column;}
.score-label{font-size:8px;color:#a4b0be;font-weight:bold;}
.score-val{font-size:13px;font-weight:900;color:#2ed573;}

.content{padding:11px;background:#0a0b12;position:relative;}
.fs-banner{display:none;margin-bottom:8px;padding:6px 10px;border-radius:8px;background:linear-gradient(90deg,#6e1248,#2d083b);border:1px solid #ffd32a;text-align:center;font-size:11px;font-weight:900;color:#ffd32a;letter-spacing:.5px;}
.fs-banner.active{display:block;animation:pulseBanner 1s infinite alternate;}
@keyframes pulseBanner{from{opacity:.85}to{opacity:1}}

.grid-container{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;background:#050509;padding:9px;border-radius:12px;border:2px solid #25293d;position:relative;overflow:hidden;}

/* Reel & Kartu */
.slot-box{background:radial-gradient(circle at top,#202438 0%,#10121d 100%);border:1.8px solid #2f3542;border-radius:10px;height:78px;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;overflow:hidden;}
.reel-inner{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;z-index:2;will-change:transform,opacity;}
.reel-inner svg{width:42px;height:42px;filter:drop-shadow(0 3px 4px rgba(0,0,0,.65));}
.card-val{position:absolute;top:3px;left:4px;font-size:8px;font-weight:800;color:#dfe4ea;background:rgba(0,0,0,.55);padding:1px 4px;border-radius:4px;}

/* Transisi turun buah lebih lambat agar jelas terlihat */
.pass-all{animation:dropStepSlow .68s linear both;}
.land-all{animation:landStepSlow .76s cubic-bezier(.18,.89,.32,1.08) both;}
.pass-slow5{animation:dropSlow5s .95s linear both;}
.land-slow5{animation:landSlow5s 1.05s cubic-bezier(.16,.88,.3,1.1) both;}

@keyframes dropStepSlow{
  0%{transform:translateY(-82px);opacity:.35;}
  20%{opacity:1;}
  80%{opacity:1;}
  100%{transform:translateY(82px);opacity:.35;}
}
@keyframes landStepSlow{
  0%{transform:translateY(-84px);opacity:.3;}
  22%{opacity:1;}
  76%{transform:translateY(4px);opacity:1;}
  100%{transform:translateY(0);opacity:1;}
}
@keyframes dropSlow5s{
  0%{transform:translateY(-78px) scale(.95);opacity:.4;}
  25%{opacity:1;}
  75%{opacity:1;}
  100%{transform:translateY(78px) scale(.95);opacity:.4;}
}
@keyframes landSlow5s{
  0%{transform:translateY(-80px) scale(.92);opacity:.35;}
  25%{opacity:1;}
  72%{transform:translateY(5px) scale(1.05);opacity:1;}
  100%{transform:translateY(0) scale(1);opacity:1;}
}

/* Kartu Spesial SCATTER */
.slot-box.is-scatter{background:radial-gradient(circle at center,#5e145e 0%,#1b0629 100%);border:2px solid #ffd32a;box-shadow:inset 0 0 14px rgba(255,211,42,.55);}
.slot-box.is-scatter .card-val{background:#ffd32a;color:#000;font-weight:900;}
.scatter-badge{position:absolute;bottom:2px;background:linear-gradient(90deg,#ffd32a,#ff9f1a);color:#000;font-size:7.5px;font-weight:900;padding:1px 5px;border-radius:4px;letter-spacing:.7px;}

/* Antisipasi slow-mo 5 detik SCATTER ke-3 */
.slot-box.chase-scatter3{border-color:#ffd32a !important;box-shadow:0 0 18px rgba(255,211,42,.85),inset 0 0 12px rgba(255,71,87,.45);z-index:4;}

/* Efek Menang */
.slot-box.win{border-color:#2ed573;background:radial-gradient(circle at center,#1b4d38 0%,#0b2419 100%);animation:bounce .38s infinite alternate;z-index:3;}
.slot-box.scatter-win{border-color:#ff4757;background:radial-gradient(circle at center,#7a124e 0%,#260418 100%);animation:pulseGold .35s infinite alternate;z-index:3;}
@keyframes bounce{from{transform:scale(1)}to{transform:scale(1.05)}}
@keyframes pulseGold{from{transform:scale(1);box-shadow:0 0 8px #ffd32a}to{transform:scale(1.07);box-shadow:0 0 18px #ff4757}}

/* Kartu Spesial Pop-Up Saat Dapat SCATTER */
.scatter-card-popup{display:none;position:fixed;inset:0;background:rgba(4,5,10,.82);z-index:99;align-items:center;justify-content:center;padding:16px;}
.scatter-card-popup.show{display:flex;animation:fadePop .22s ease-out;}
@keyframes fadePop{from{opacity:0}to{opacity:1}}
.special-card{width:100%;max-width:300px;background:linear-gradient(155deg,#3a0b4a 0%,#160724 55%,#2e1b06 100%);border:2.5px solid #ffd32a;border-radius:16px;padding:16px;text-align:center;box-shadow:0 0 32px rgba(255,211,42,.55),0 14px 30px rgba(0,0,0,.9);transform:scale(.85);animation:cardZoom .35s cubic-bezier(.18,1.25,.35,1) forwards;}
@keyframes cardZoom{0%{transform:scale(.7) rotate(-3deg)}70%{transform:scale(1.04) rotate(1deg)}100%{transform:scale(1) rotate(0)}}
.sc-tag{display:inline-block;background:linear-gradient(90deg,#ffd32a,#ff9f1a);color:#000;font-size:9px;font-weight:900;padding:2px 8px;border-radius:99px;letter-spacing:1px;margin-bottom:8px;}
.sc-title{font-size:17px;font-weight:900;color:#ffd32a;letter-spacing:.6px;margin-bottom:8px;}
.sc-art{width:84px;height:84px;margin:0 auto 10px;border-radius:14px;background:rgba(255,211,42,.1);border:1.5px solid rgba(255,211,42,.55);display:flex;align-items:center;justify-content:center;}
.sc-art svg{width:64px;height:64px;}
.sc-desc{font-size:11.5px;color:#f1f2f6;font-weight:700;line-height:1.4;margin-bottom:12px;}
.sc-reward{font-size:14px;font-weight:900;color:#2ed573;background:rgba(0,0,0,.45);border:1px solid rgba(46,213,115,.4);border-radius:8px;padding:6px 8px;margin-bottom:12px;}
.sc-btn{width:100%;padding:9px;border:none;border-radius:9px;background:linear-gradient(90deg,#ffd32a,#ffa801);color:#000;font-size:12px;font-weight:900;cursor:pointer;}

/* Panel Harga & Taruhan */
.pay-strip{margin-top:9px;background:#141724;border:1px solid #25293d;border-radius:8px;padding:6px 8px;font-size:9px;color:#b2bec3;display:flex;justify-content:space-between;gap:4px;flex-wrap:wrap;}
.pay-strip span b{color:#ffd32a;}

.bet-controls{display:flex;align-items:center;justify-content:space-between;margin-top:9px;background:#181b2b;padding:8px 10px;border-radius:10px;border:1px solid #25293d;}
.bet-label{font-size:10.5px;font-weight:bold;color:#a4b0be;line-height:1.3;}
.bet-btn-group{display:flex;gap:5px;}
.btn-bet{background:#23273d;border:1px solid #3c4261;border-radius:6px;color:#fff;padding:6px 8px;font-size:10.5px;font-weight:bold;cursor:pointer;}
.btn-bet:active{transform:scale(.95);}

.action-row{display:flex;gap:8px;margin-top:10px;}
.btn-spin{flex:2;padding:13px;background:linear-gradient(180deg,#ffd32a,#ffa801);border:1px solid #ff9f1a;border-radius:10px;color:#000;font-size:14px;font-weight:900;cursor:pointer;box-shadow:0 4px 14px rgba(255,168,1,.32);}
.btn-spin.fs-active{background:linear-gradient(180deg,#ff6b81,#e84118);border-color:#ff4757;color:#fff;box-shadow:0 4px 16px rgba(255,71,87,.45);}
.btn-spin:disabled{opacity:.65;cursor:not-allowed;}
.btn-spin:active{transform:translateY(2px);}

.btn-stop{flex:1;padding:13px;background:linear-gradient(180deg,#ff4757,#c0392b);border:1px solid #ff6b81;border-radius:10px;color:#fff;font-size:13px;font-weight:900;cursor:pointer;box-shadow:0 4px 12px rgba(255,71,87,.3);}
.btn-stop:disabled{opacity:.35;cursor:not-allowed;box-shadow:none;}
.btn-stop:active{transform:translateY(2px);}

#status{text-align:center;margin-top:9px;font-size:11px;color:#dfe4ea;font-weight:bold;min-height:16px;}
.db-note{text-align:center;margin-top:5px;font-size:8.5px;color:#7bed9f;font-weight:bold;}
.disclaimer{text-align:center;margin-top:3px;font-size:8px;color:#747d8c;}
</style>
<body>
<div class="wrap">
  <div class="box" id="mainBox">
    <div class="head">
      <div class="title-group">
        <div class="title">ISLAND FRUIT SLOT</div>
        <div class="subtitle">3+ SCATTER = 10 FREE SPIN • HARGA 100 - 1,000</div>
      </div>
      <div class="right-head">
        <div class="scorebox">
          <div class="score-item">
            <div class="score-label">KOIN</div>
            <div class="score-val" id="balance">${formatNum(safeBal)}</div>
          </div>
        </div>
        <div class="sound-btn" id="btnSound">SND</div>
      </div>
    </div>

    <div class="content">
      <div class="fs-banner" id="fsBanner">FREE SPIN AKTIF • SISA: <span id="fsLeft">0</span> KALI • TOTAL BONUS: <span id="fsTotalWin">0</span></div>

      <div class="grid-container">
        <div class="slot-box" id="b0"></div>
        <div class="slot-box" id="b1"></div>
        <div class="slot-box" id="b2"></div>
        <div class="slot-box" id="b3"></div>
        <div class="slot-box" id="b4"></div>
        <div class="slot-box" id="b5"></div>
        <div class="slot-box" id="b6"></div>
        <div class="slot-box" id="b7"></div>
        <div class="slot-box" id="b8"></div>
      </div>

      <div class="pay-strip">
        <span>Jeruk <b>100</b></span>
        <span>Lemon <b>200</b></span>
        <span>Semangka <b>350</b></span>
        <span>Anggur <b>500</b></span>
        <span>Lonceng <b>700</b></span>
        <span>Berlian <b>850</b></span>
        <span>777 <b>1,000</b></span>
        <span>3+ Scatter <b>10 FS</b></span>
      </div>

      <div class="bet-controls">
        <div class="bet-label">
          BET LEVEL: <span id="betLevelText" style="color:#ffd32a;">1x</span><br>
          BIAYA SPIN: <span id="betCostText" style="color:#ff6b81;">500</span> KOIN
        </div>
        <div class="bet-btn-group">
          <div class="btn-bet" id="btnBetMinus">-1x</div>
          <div class="btn-bet" id="btnBetPlus">+1x</div>
          <div class="btn-bet" id="btnBetMax">MAX</div>
        </div>
      </div>

      <div class="action-row">
        <button class="btn-spin" id="btnSpin">PUTAR (SPIN)</button>
        <button class="btn-stop" id="btnStop" disabled>STOP</button>
      </div>
      <div id="status">2 SCATTER = Bonus Koin • 3+ SCATTER = 10 FREE SPIN!</div>
      <div class="db-note" id="dbStatus">Tersimpan di /home/container/database.json (${safeUserId})</div>
      <div class="disclaimer">Mode hiburan saja • Koin tidak dapat diperjualbelikan atau diuangkan</div>
    </div>
  </div>
</div>

<!-- Kartu Spesial SCATTER -->
<div class="scatter-card-popup" id="scatterPopup">
  <div class="special-card">
    <div class="sc-tag">KARTU SPESIAL SCATTER</div>
    <div class="sc-title" id="scPopupTitle">SCATTER TERBUKA!</div>
    <div class="sc-art" id="scPopupArt"></div>
    <div class="sc-desc" id="scPopupDesc">Kartu spesial muncul di reel!</div>
    <div class="sc-reward" id="scPopupReward">+0 KOIN</div>
    <button class="sc-btn" id="scCloseBtn">LANJUTKAN</button>
  </div>
</div>

<script>
var CARD_PRICE = {
  JRK: 100,
  LMN: 200,
  MLN: 350,
  GRP: 500,
  BL:  700,
  DM:  850,
  '777': 1000,
  SCT: 1000
};

var ICONS = {
  JRK: '<svg viewBox="0 0 64 64"><path d="M32 14 C34 9, 40 8, 43 10" stroke="#2ed573" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="38" cy="12" rx="6" ry="3.2" transform="rotate(-15 38 12)" fill="#20bf6b"/><circle cx="32" cy="36" r="19" fill="#ff9f1a"/><circle cx="26" cy="30" r="5" fill="#ffda79" opacity="0.65"/></svg>',
  LMN: '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="32" rx="22" ry="15" transform="rotate(-25 32 32)" fill="#ffd32a"/><circle cx="12" cy="41" r="4" fill="#f7b731"/><circle cx="52" cy="23" r="4" fill="#f7b731"/><ellipse cx="30" cy="28" rx="14" ry="7" transform="rotate(-25 30 28)" fill="#fff200" opacity="0.6"/></svg>',
  MLN: '<svg viewBox="0 0 64 64"><path d="M10 26 A22 22 0 0 0 54 26 Z" fill="#20bf6b"/><path d="M14 26 A18 18 0 0 0 50 26 Z" fill="#ff4757"/><circle cx="25" cy="32" r="2" fill="#1e272e"/><circle cx="32" cy="36" r="2" fill="#1e272e"/><circle cx="39" cy="32" r="2" fill="#1e272e"/></svg>',
  GRP: '<svg viewBox="0 0 64 64"><path d="M32 10 L32 18 M32 14 L40 10" stroke="#2ed573" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="24" r="7" fill="#a55eea"/><circle cx="40" cy="24" r="7" fill="#8854d0"/><circle cx="32" cy="26" r="7" fill="#b87aff"/><circle cx="20" cy="35" r="7" fill="#8854d0"/><circle cx="32" cy="36" r="7" fill="#a55eea"/><circle cx="44" cy="35" r="7" fill="#8854d0"/><circle cx="26" cy="45" r="7" fill="#a55eea"/><circle cx="38" cy="45" r="7" fill="#8854d0"/><circle cx="32" cy="53" r="7" fill="#b87aff"/></svg>',
  BL:  '<svg viewBox="0 0 64 64"><path d="M32 10 C20 10, 16 22, 16 36 L10 44 L54 44 L48 36 C48 22, 44 10, 32 10 Z" fill="#ffd32a"/><circle cx="32" cy="48" r="6" fill="#fa8231"/><path d="M22 18 C22 14, 28 13, 30 14" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>',
  DM:  '<svg viewBox="0 0 64 64"><polygon points="20,14 44,14 56,28 32,54 8,28" fill="#00d2d3"/><polygon points="20,14 32,28 8,28" fill="#48dbfb"/><polygon points="44,14 56,28 32,28" fill="#0abde3"/><polygon points="20,14 44,14 32,28" fill="#81ecec"/></svg>',
  '777':'<svg viewBox="0 0 64 64"><rect x="6" y="10" width="52" height="44" rx="8" fill="#eb3b5a" stroke="#ffd32a" stroke-width="3"/><text x="32" y="42" font-family="Arial Black,sans-serif" font-size="24" font-weight="900" fill="#ffd32a" text-anchor="middle">777</text></svg>',
  SCT: '<svg viewBox="0 0 64 64"><rect x="12" y="5" width="40" height="50" rx="6" fill="#2d083b" stroke="#ffd32a" stroke-width="2.5"/><polygon points="32,11 37,22 49,23 40,31 42,43 32,37 22,43 24,31 15,23 27,22" fill="#ffd32a"/><circle cx="32" cy="28" r="5" fill="#ff3838"/></svg><div class="scatter-badge">SCATTER</div>'
};

var SPECIAL_ART = '<svg viewBox="0 0 64 64"><rect x="11" y="5" width="42" height="52" rx="7" fill="#2d083b" stroke="#ffd32a" stroke-width="3"/><polygon points="32,11 38,23 51,24 41,33 44,46 32,39 20,46 23,33 13,24 26,23" fill="#ffd32a"/><circle cx="32" cy="29" r="5.5" fill="#ff4757"/></svg>';

var NORMAL_CARDS = ['JRK','LMN','MLN','GRP','BL','DM','777'];

var balance = ${safeBal};
var betLevel = 1;
var freeSpinsLeft = 0;
var freeSpinWinTotal = 0;
var isSpinning = false;
var stopRequested = false;
var activeTimers = [];
var popupOpen = false;
var pendingFreeSpinCallback = null;
var soundOn = true;
var audioCtx = null;

var mainBoxEl = document.getElementById('mainBox');
var fsBannerEl = document.getElementById('fsBanner');
var fsLeftEl = document.getElementById('fsLeft');
var fsTotalWinEl = document.getElementById('fsTotalWin');
var balanceEl = document.getElementById('balance');
var betLevelTextEl = document.getElementById('betLevelText');
var betCostTextEl = document.getElementById('betCostText');
var statusEl = document.getElementById('status');
var dbStatusEl = document.getElementById('dbStatus');
var btnBetMinus = document.getElementById('btnBetMinus');
var btnBetPlus = document.getElementById('btnBetPlus');
var btnBetMax = document.getElementById('btnBetMax');
var btnSpin = document.getElementById('btnSpin');
var btnStop = document.getElementById('btnStop');
var btnSound = document.getElementById('btnSound');

var scatterPopupEl = document.getElementById('scatterPopup');
var scPopupTitleEl = document.getElementById('scPopupTitle');
var scPopupArtEl = document.getElementById('scPopupArt');
var scPopupDescEl = document.getElementById('scPopupDesc');
var scPopupRewardEl = document.getElementById('scPopupReward');
var scCloseBtn = document.getElementById('scCloseBtn');

function getSpinCost() {
  return betLevel * 500;
}

function formatNum(n) {
  return Number(n || 0).toLocaleString('en-US');
}

function renderCell(index, code, animMode) {
  var el = document.getElementById('b' + index);
  el.dataset.code = code;
  var price = (CARD_PRICE[code] || 100) * betLevel;
  var animClass = '';
  if (animMode === 'pass') animClass = ' pass-all';
  else if (animMode === 'land') animClass = ' land-all';
  else if (animMode === 'pass5') animClass = ' pass-slow5';
  else if (animMode === 'land5') animClass = ' land-slow5';

  el.innerHTML = '<div class="reel-inner' + animClass + '"><div class="card-val">' + formatNum(price) + '</div>' + (ICONS[code] || code) + '</div>';
  if (code === 'SCT') {
    el.classList.add('is-scatter');
  } else {
    el.classList.remove('is-scatter');
  }
}

['JRK','LMN','MLN','GRP','SCT','DM','BL','777','JRK'].forEach(function(code, idx){
  renderCell(idx, code, 'land');
});

function getAudio(){if(!audioCtx){audioCtx=new(window.AudioContext||window.webkitAudioContext)()}if(audioCtx.state==='suspended')audioCtx.resume();return audioCtx}
function playTone(f,d,t,v,delaySec){
  if(!soundOn)return;
  try{
    var a=getAudio();
    var startAt = a.currentTime + (delaySec || 0);
    var o=a.createOscillator();
    var g=a.createGain();
    o.type=t||'sine';
    o.frequency.setValueAtTime(f,startAt);
    g.gain.setValueAtTime(0.0001,startAt);
    g.gain.exponentialRampToValueAtTime(v||0.12,startAt+0.012);
    g.gain.exponentialRampToValueAtTime(0.0001,startAt+(d||0.18));
    o.connect(g);
    g.connect(a.destination);
    o.start(startAt);
    o.stop(startAt+(d||0.18)+0.05);
  }catch(e){}
}
function dropTick(){playTone(330,0.06,'triangle',0.045,0)}
function slow5Tick(n){playTone(500 + (n % 6)*40, 0.16, 'sine', 0.08, 0)}
function thengThengThengSound(){
  playTone(1046.5, 0.26, 'sine', 0.24, 0.00);
  playTone(1318.5, 0.28, 'sine', 0.24, 0.16);
  playTone(1567.98, 0.42, 'sine', 0.26, 0.32);
}
function scatterHit(count){
  var base = 780 + count*140;
  playTone(base,0.14,'sine',0.2,0);
  setTimeout(function(){playTone(base*1.25,0.22,'triangle',0.22,0)},85);
}
function freeSpinTriggerSound(){
  thengThengThengSound();
  setTimeout(function(){
    var notes = [587, 784, 987, 1174];
    notes.forEach(function(freq, i){
      setTimeout(function(){ playTone(freq, 0.16, 'triangle', 0.22, 0); }, i*90);
    });
  }, 380);
}
function winSound(){playTone(523,0.1,'sine',0.15,0);setTimeout(function(){playTone(659,0.1,'sine',0.15,0)},80);setTimeout(function(){playTone(783,0.22,'sine',0.2,0)},160)}
function jackpotSound(){playTone(880,0.16,'triangle',0.22,0);setTimeout(function(){playTone(1174,0.32,'triangle',0.25,0)},130)}

function updateUI(){
  balanceEl.textContent = formatNum(balance);
  betLevelTextEl.textContent = betLevel + 'x';
  betCostTextEl.textContent = freeSpinsLeft > 0 ? 'GRATIS (FS)' : formatNum(getSpinCost());
  btnStop.disabled = !isSpinning;

  for(var i=0;i<9;i++){
    var box = document.getElementById('b'+i);
    var valEl = box.querySelector('.card-val');
    if(valEl){
      var code = box.classList.contains('is-scatter') ? 'SCT' : (box.dataset.code || 'JRK');
      valEl.textContent = formatNum((CARD_PRICE[code] || 100) * betLevel);
    }
  }

  if(freeSpinsLeft > 0 || (isSpinning && fsBannerEl.classList.contains('active'))){
    mainBoxEl.classList.add('fs-mode');
    fsBannerEl.classList.add('active');
    fsLeftEl.textContent = freeSpinsLeft;
    fsTotalWinEl.textContent = formatNum(freeSpinWinTotal);
    btnSpin.classList.add('fs-active');
    btnSpin.textContent = 'FREE SPIN (' + freeSpinsLeft + ')';
  } else {
    mainBoxEl.classList.remove('fs-mode');
    fsBannerEl.classList.remove('active');
    btnSpin.classList.remove('fs-active');
    btnSpin.textContent = 'PUTAR (SPIN)';
  }
}

function showSpecialScatterCard(count, rewardAmount, gotFreeSpin, onDone){
  popupOpen = true;
  pendingFreeSpinCallback = onDone || null;
  scPopupArtEl.innerHTML = SPECIAL_ART;
  scPopupTitleEl.textContent = gotFreeSpin ? (count + 'x SCATTER • +10 FREE SPIN!') : (count + 'x KARTU SPESIAL SCATTER');
  scPopupDescEl.textContent = gotFreeSpin
    ? 'Kartu spesial aktif! Mendapat 10 putaran gratis otomatis tanpa memotong koin.'
    : 'Kartu spesial muncul di reel! Dapatkan bonus koin instan.';
  scPopupRewardEl.textContent = '+' + formatNum(rewardAmount) + ' KOIN';
  thengThengThengSound();
  scatterPopupEl.classList.add('show');
}

function closeSpecialScatterCard(){
  scatterPopupEl.classList.remove('show');
  popupOpen = false;
  var cb = pendingFreeSpinCallback;
  pendingFreeSpinCallback = null;
  if(typeof cb === 'function'){
    setTimeout(cb, 350);
  }
}

scCloseBtn.addEventListener('click', closeSpecialScatterCard);

function clearEffects(){
  for(var i=0;i<9;i++){
    document.getElementById('b'+i).classList.remove('win','scatter-win','chase-scatter3');
  }
}

function clearActiveTimers(){
  while(activeTimers.length > 0){
    var t = activeTimers.pop();
    clearInterval(t);
    clearTimeout(t);
  }
}

function pickCard(forceNormal){
  if(!forceNormal && Math.random() < 0.055){
    return 'SCT';
  }
  return NORMAL_CARDS[Math.floor(Math.random()*NORMAL_CARDS.length)];
}

function stopSpinNow(){
  if(!isSpinning) return;
  stopRequested = true;
  clearActiveTimers();
  statusEl.textContent = 'Putaran dihentikan!';
  var finalRes = [];
  for(var i=0;i<9;i++){
    var box = document.getElementById('b'+i);
    box.classList.remove('chase-scatter3');
    var code = box.dataset.code || pickCard(true);
    finalRes.push(code);
    renderCell(i, code, 'land');
  }
  isSpinning = false;
  evaluateWin(finalRes, false);
}

// 9 kotak turun bareng dalam ~3 detik dengan interval 750ms (4 langkah x 750ms = 3000ms)
function startSpin(isAutoFreeSpin){
  if(isSpinning || popupOpen) return;

  var usingFreeSpin = !!isAutoFreeSpin || freeSpinsLeft > 0;
  if(usingFreeSpin){
    freeSpinsLeft = Math.max(0, freeSpinsLeft - 1);
  } else {
    var cost = getSpinCost();
    if(balance < cost){
      statusEl.textContent = 'Koin tidak cukup! Turunkan BET LEVEL atau isi ulang.';
      return;
    }
    balance -= cost;
    freeSpinWinTotal = 0;
  }

  isSpinning = true;
  stopRequested = false;
  clearActiveTimers();
  btnSpin.disabled = true;
  updateUI();
  clearEffects();
  statusEl.textContent = usingFreeSpin ? '9 kotak FREE SPIN turun pelan (3 dtk)...' : '9 kotak turun pelan dalam 3 detik...';

  var results = new Array(9);
  var scatterFound = 0;

  var mainStep = 0;
  var mainTicks = 4;
  var mainTimer = setInterval(function(){
    if(stopRequested){
      clearInterval(mainTimer);
      return;
    }
    mainStep++;
    var isFinalPhase = (mainStep >= mainTicks);

    for(var idx = 0; idx < 9; idx++){
      if(isFinalPhase){
        var card = pickCard(false);
        results[idx] = card;
        renderCell(idx, card, 'land');
        if(card === 'SCT'){
          scatterFound++;
          scatterHit(scatterFound);
        }
      } else {
        renderCell(idx, pickCard(false), 'pass');
      }
    }
    dropTick();

    if(isFinalPhase){
      clearInterval(mainTimer);
      if(scatterFound === 2){
        startSlowMoScatter3(results, usingFreeSpin);
      } else {
        isSpinning = false;
        evaluateWin(results, usingFreeSpin);
      }
    }
  }, 750);

  activeTimers.push(mainTimer);
}

// Slow-mo 5 detik untuk mencoba mendapatkan SCATTER ke-3 (5 langkah x 1000ms = 5000ms)
function startSlowMoScatter3(currentResults, usingFreeSpin){
  if(stopRequested) return;
  statusEl.textContent = '2 SCATTER! Slow-mo 5 detik mengejar SCATTER ke-3...';

  var candidateIndices = [];
  for(var i = 0; i < 9; i++){
    if(currentResults[i] !== 'SCT'){
      candidateIndices.push(i);
      document.getElementById('b'+i).classList.add('chase-scatter3');
    }
  }

  if(candidateIndices.length === 0){
    isSpinning = false;
    evaluateWin(currentResults, usingFreeSpin);
    return;
  }

  var slowStep = 0;
  var slowTicks = 5;
  var slowTimer = setInterval(function(){
    if(stopRequested){
      clearInterval(slowTimer);
      return;
    }
    slowStep++;
    slow5Tick(slowStep);

    var doneSlow = (slowStep >= slowTicks);
    for(var c = 0; c < candidateIndices.length; c++){
      var idx = candidateIndices[c];
      if(doneSlow){
        var finalCard = (Math.random() < 0.13) ? 'SCT' : pickCard(true);
        currentResults[idx] = finalCard;
        document.getElementById('b'+idx).classList.remove('chase-scatter3');
        renderCell(idx, finalCard, 'land5');
        if(finalCard === 'SCT'){
          scatterHit(3);
        }
      } else {
        var previewCard = ((slowStep + c) % 3 === 0) ? 'SCT' : pickCard(true);
        renderCell(idx, previewCard, 'pass5');
      }
    }

    if(doneSlow){
      clearInterval(slowTimer);
      isSpinning = false;
      evaluateWin(currentResults, usingFreeSpin);
    }
  }, 1000);

  activeTimers.push(slowTimer);
}

function evaluateWin(res, usingFreeSpin){
  var lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  var totalWin = 0;
  var winMap = {};
  var scatterIdx = [];

  for(var s=0;s<9;s++){
    if(res[s] === 'SCT') scatterIdx.push(s);
  }

  for(var i=0;i<lines.length;i++){
    var l = lines[i];
    var a = res[l[0]], b = res[l[1]], c = res[l[2]];
    if(a !== 'SCT' && a === b && b === c){
      var lineReward = (CARD_PRICE[a] || 100) * betLevel * 2;
      totalWin += lineReward;
      winMap[l[0]] = true;
      winMap[l[1]] = true;
      winMap[l[2]] = true;
    }
  }

  var scatterReward = 0;
  var triggeredFreeSpin = false;
  if(scatterIdx.length >= 2){
    var sMult = scatterIdx.length === 2 ? 2 : (scatterIdx.length === 3 ? 6 : 15);
    scatterReward = CARD_PRICE.SCT * betLevel * sMult;
    totalWin += scatterReward;
    for(var k=0;k<scatterIdx.length;k++){
      document.getElementById('b'+scatterIdx[k]).classList.add('scatter-win');
    }
    if(scatterIdx.length >= 3){
      freeSpinsLeft += 10;
      triggeredFreeSpin = true;
    }
  }

  if(totalWin > 0){
    balance += totalWin;
    if(usingFreeSpin || triggeredFreeSpin){
      freeSpinWinTotal += totalWin;
    }
  }

  updateUI();
  dbStatusEl.textContent = 'Saldo Koin: ' + formatNum(balance) + ' • Tersimpan di database.json';

  for(var idxKey in winMap){
    document.getElementById('b'+idxKey).classList.add('win');
  }

  var continueNextFreeSpin = function(){
    if(freeSpinsLeft > 0){
      btnSpin.disabled = true;
      var fsTimer = setTimeout(function(){
        startSpin(true);
      }, 950);
      activeTimers.push(fsTimer);
    } else {
      btnSpin.disabled = false;
      if(usingFreeSpin && freeSpinWinTotal > 0){
        statusEl.textContent = 'FREE SPIN SELESAI! Total hadiah bonus: +' + formatNum(freeSpinWinTotal) + ' Koin';
      }
    }
  };

  if(scatterIdx.length >= 2){
    if(triggeredFreeSpin){
      freeSpinTriggerSound();
      statusEl.textContent = scatterIdx.length + ' SCATTER! Dapat +10 FREE SPIN & +' + formatNum(totalWin) + ' Koin';
    } else {
      jackpotSound();
      statusEl.textContent = '2 SCATTER! Menang +' + formatNum(totalWin) + ' Koin';
    }
    showSpecialScatterCard(scatterIdx.length, scatterReward, triggeredFreeSpin, continueNextFreeSpin);
    return;
  }

  if(totalWin > 0){
    if(totalWin >= getSpinCost() * 4){
      jackpotSound();
      statusEl.textContent = 'SUPER WIN! Menang +' + formatNum(totalWin) + ' Koin';
    } else {
      winSound();
      statusEl.textContent = 'MENANG +' + formatNum(totalWin) + ' Koin!';
    }
  } else if(!stopRequested) {
    statusEl.textContent = usingFreeSpin ? 'Free spin ini belum kena garis.' : 'Belum kena garis atau SCATTER. Coba lagi!';
  }

  continueNextFreeSpin();
}

btnBetMinus.addEventListener('click',function(){
  if(isSpinning || freeSpinsLeft > 0 || popupOpen) return;
  if(betLevel > 1){ betLevel--; updateUI(); }
});
btnBetPlus.addEventListener('click',function(){
  if(isSpinning || freeSpinsLeft > 0 || popupOpen) return;
  if(betLevel < 10 && (betLevel + 1) * 500 <= balance){ betLevel++; updateUI(); }
});
btnBetMax.addEventListener('click',function(){
  if(isSpinning || freeSpinsLeft > 0 || popupOpen) return;
  var maxAfford = Math.max(1, Math.min(10, Math.floor(balance / 500)));
  betLevel = maxAfford;
  updateUI();
});
btnSpin.addEventListener('click', function(){
  if(popupOpen) return;
  if(freeSpinsLeft > 0) startSpin(true);
  else startSpin(false);
});
btnStop.addEventListener('click', stopSpinNow);
btnSound.addEventListener('click', function(){
  soundOn = !soundOn;
  btnSound.textContent = soundOn ? 'SND' : 'MUTE';
});

updateUI();
</script>
</body>`;
}

const handler = async (m, context = {}) => {
	const denn = context.conn || context.denn || this;
	try {
		const userId = (m && (m.sender || m.key?.participant || m.chat)) || 'default_user';
		const savedBalance = getUserBalance(userId);
		const html = buildHtml(savedBalance, userId);

		const rich = new AIRich(denn);

		const section = {
			view_model: {
				primitive: {
					__typename: 'GenAIaeacdsnwHtmlPrimitive',
					payload: html,
					trusted_sources: [],
				},
				__typename: 'GenAISingleLayoutViewModel',
			},
		};

		const submessage = {
			messageType: 2,
			messageText: 'ISLAND FRUIT SLOT',
		};

		rich._addContent(section, submessage);

		await rich.send(m.chat, {
			quoted: m,
		});

		setUserBalance(userId, savedBalance);

		console.log('[Rich Slot] Pesan berhasil dikirim! DB:', DB_PATH);
	} catch (e) {
		console.error('[Rich Slot Error]', e);
		if (typeof m.reply === 'function') {
			await m.reply(`Gagal menampilkan Slot: ${e.message}`);
		}
	}
};

handler.help = ['slot', 'fruitslot'];
handler.tags = ['rich'];
handler.command = /^(slot2|fruitslot)$/i;

module.exports = handler;