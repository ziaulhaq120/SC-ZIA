'use strict';

process.env.TZ = 'Asia/Jakarta';
const levelling = require('../lib/levelling');
const { AIRich } = require('../lib/messagebuilder.js');

const MENU_THUMB = 'https://raw.githubusercontent.com/ziaulhaq120/DATABASE/refs/heads/main/menu/menu.jpg';

function toSmallCaps(str = '') {
	const normal = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
	const small = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ';
	return String(str).replace(/[a-zA-Z]/g, (ch) => {
		const idx = normal.indexOf(ch);
		return idx !== -1 ? small[idx] : ch;
	});
}

function escapeHtml(str = '') {
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

const allTags = {
	'all': 'all',
	'advanced': 'advanced',
	'ai': 'ai',
	'anonymous': 'anonymous',
	'downloader': 'downloader',
	'fun': 'fun',
	'game': 'game',
	'github': 'github',
	'group': 'group',
	'image': 'image',
	'info': 'info',
	'internet': 'internet',
	'islam': 'islam',
	'kerang': 'kerang',
	'main': 'main',
	'maker': 'maker',
	'news': 'news',
	'nsfw': 'nsfw',
	'owner': 'owner',
	'quotes': 'quotes',
	'random': 'random',
	'rich': 'rich',
	'rpg': 'rpg',
	'rpgG': 'rpgG',
	'shortlink': 'shortlink',
	'stalk': 'stalk',
	'sticker': 'sticker',
	'store': 'store',
	'tools': 'tools',
	'voice': 'voice',
	'xp': 'xp',
};

const arrayMenu = [
	'all',
	...Object.keys(allTags)
		.filter((k) => k !== 'all')
		.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())),
];

function buildRichMenuHtml({ info, categoriesData, initialTag, prefix }) {
	const safeJson = JSON.stringify({
		info,
		categoriesData,
		initialTag,
		prefix,
	}).replace(/</g, '\\u003c');

	return `<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;user-select:none}
html,body{margin:0;padding:0;background:transparent;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#f1f5f9;width:100%;overflow-x:hidden;}
.wrap{width:100%;max-width:440px;margin:0 auto;padding:8px;}

/* Kartu Utama Ringkas dengan Background Hujan & Petir */
.card{position:relative;width:100%;background:linear-gradient(180deg,rgba(7,10,20,.94) 0%,rgba(3,5,12,.98) 100%);border:1.5px solid rgba(56,189,248,.38);border-radius:18px;overflow:hidden;box-shadow:0 14px 34px rgba(0,0,0,.92);}
#bgCanvas{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;display:block;}
.content-layer{position:relative;z-index:2;}

/* Banner Thumbnail Ringkas */
.hero{position:relative;height:112px;background:rgba(14,18,32,.75);overflow:hidden;border-bottom:1px solid rgba(148,163,184,.18);}
.hero img{width:100%;height:100%;object-fit:cover;display:block;opacity:.68;}
.hero-overlay{position:absolute;inset:0;background:linear-gradient(180deg,rgba(9,11,18,.25) 0%,rgba(11,14,24,.92) 100%);padding:10px 14px;display:flex;flex-direction:column;justify-content:flex-end;}
.bot-badge{display:inline-block;width:fit-content;font-size:8.5px;font-weight:800;letter-spacing:.9px;color:#38bdf8;background:rgba(56,189,248,.14);border:1px solid rgba(56,189,248,.35);padding:2px 8px;border-radius:99px;margin-bottom:3px;}
.bot-name{font-size:16px;font-weight:900;letter-spacing:.6px;color:#ffffff;}
.bot-greet{font-size:10.5px;color:#cbd5e1;margin-top:2px;}

/* Info Sistem Real-Time */
.meta-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:8px 12px 6px;}
.meta-box{background:rgba(12,16,30,.78);border:1px solid rgba(148,163,184,.18);border-radius:10px;padding:6px 7px;min-width:0;text-align:center;}
.m-lbl{font-size:8px;color:#7c88a6;font-weight:800;text-transform:uppercase;}
.m-val{font-size:10px;color:#f8fafc;font-weight:800;margin-top:2px;white-space:nowrap;font-family:'Courier New',Consolas,monospace;}

/* Bar Pencarian & Kategori Scroll Samping + Tombol Geser */
.controls{padding:4px 12px 6px;}
.search-input{width:100%;background:rgba(10,14,26,.82);border:1px solid rgba(148,163,184,.22);border-radius:10px;padding:7px 10px;color:#f8fafc;font-size:11px;outline:none;margin-bottom:7px;}
.search-input::placeholder{color:#64748b;}

.cat-bar{display:flex;align-items:center;gap:5px;width:100%;}
.nav-arrow{width:26px;height:26px;border-radius:99px;background:rgba(22,28,48,.88);border:1px solid rgba(148,163,184,.28);color:#e2e8f0;font-size:13px;font-weight:900;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:0 0 auto;touch-action:manipulation;}
.nav-arrow:active{background:#2563eb;border-color:#38bdf8;color:#fff;}

.cat-pills{display:flex;flex-wrap:nowrap;align-items:center;gap:6px;overflow-x:auto;overflow-y:hidden;padding:2px;-webkit-overflow-scrolling:touch;touch-action:pan-x;scrollbar-width:none;flex:1 1 auto;min-width:0;cursor:grab;}
.cat-pills.dragging{cursor:grabbing;}
.cat-pills::-webkit-scrollbar{display:none;}
.pill{background:rgba(16,21,38,.82);border:1px solid rgba(148,163,184,.2);color:#94a3b8;border-radius:99px;padding:5px 11px;font-size:9.5px;font-weight:800;white-space:nowrap;cursor:pointer;flex:0 0 auto;touch-action:pan-x;}
.pill.active{background:#2563eb;border-color:#38bdf8;color:#ffffff;}

/* Toast Salin Perintah */
.copy-toast{display:none;margin:0 12px 6px;padding:5px 9px;border-radius:8px;background:rgba(34,197,94,.16);border:1px solid rgba(74,222,128,.45);color:#4ade80;font-size:10px;font-weight:800;text-align:center;}
.copy-toast.show{display:block;}

/* Area Command Ringkas + Tombol Panah Naik/Turun */
.cmd-shell{padding:0 12px 8px;}
.list-area{height:215px;overflow-y:auto;overflow-x:hidden;padding-right:2px;scrollbar-width:none;}
.list-area::-webkit-scrollbar{display:none;}
.cat-group{background:rgba(11,15,28,.78);border:1px solid rgba(148,163,184,.16);border-radius:12px;padding:8px 10px;margin-bottom:7px;}
.cat-title{font-size:10.5px;font-weight:900;color:#38bdf8;letter-spacing:.5px;margin-bottom:5px;padding-bottom:3px;border-bottom:1px solid rgba(148,163,184,.14);display:flex;justify-content:space-between;}
.cmd-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;}
.cmd-chip{background:rgba(20,26,44,.84);border:1px solid rgba(148,163,184,.2);border-radius:8px;padding:5px 7px;font-size:10px;color:#e2e8f0;font-weight:700;display:flex;justify-content:space-between;align-items:center;gap:4px;overflow:hidden;cursor:pointer;text-align:left;}
.cmd-chip:active{background:#1e2948;border-color:#38bdf8;transform:scale(.98);}
.cmd-chip.copied{background:rgba(34,197,94,.2);border-color:#4ade80;color:#86efac;}
.cmd-txt{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.cmd-flag{font-size:8px;color:#fbbf24;font-weight:900;flex-shrink:0;}

/* Bar Tombol Panah Scroll Atas/Bawah Daftar Menu */
.v-scroll-bar{margin-top:6px;display:flex;align-items:center;justify-content:space-between;gap:8px;background:rgba(13,18,34,.85);border:1px solid rgba(148,163,184,.2);border-radius:10px;padding:5px 8px;}
.v-btn{background:#19223c;border:1px solid #2e3c66;color:#f8fafc;border-radius:8px;padding:4px 12px;font-size:10px;font-weight:900;cursor:pointer;display:inline-flex;align-items:center;gap:4px;touch-action:manipulation;}
.v-btn:active{background:#2563eb;border-color:#38bdf8;}
.v-status{font-size:9.5px;color:#94a3b8;font-weight:700;text-align:center;flex:1;}

.foot{padding:7px 12px 10px;border-top:1px solid rgba(148,163,184,.16);display:flex;justify-content:space-between;align-items:center;font-size:9px;color:#94a3b8;}
</style>
<body>
<div class="wrap">
  <div class="card" id="menuCard">
    <canvas id="bgCanvas"></canvas>

    <div class="content-layer">
      <div class="hero">
        <img src="${escapeHtml(MENU_THUMB)}" alt="ZIA-MULTIDIVICE" onerror="this.style.display='none'">
        <div class="hero-overlay">
          <div class="bot-badge">${toSmallCaps('BAILEYS RICH MENU')}</div>
          <div class="bot-name">ZIA-MULTIDIVICE</div>
          <div class="bot-greet" id="greetText"></div>
        </div>
      </div>

      <div class="meta-grid">
        <div class="meta-box">
          <div class="m-lbl">${toSmallCaps('Uptime')}</div>
          <div class="m-val" id="mUptime">00:00:00</div>
        </div>
        <div class="meta-box">
          <div class="m-lbl">${toSmallCaps('Tanggal')}</div>
          <div class="m-val" id="mDate"></div>
        </div>
        <div class="meta-box">
          <div class="m-lbl">${toSmallCaps('Waktu')}</div>
          <div class="m-val" id="mTime">00:00:00</div>
        </div>
      </div>

      <div class="controls">
        <input type="text" class="search-input" id="searchCmd" placeholder="${toSmallCaps('Cari perintah atau kategori...')}">
        <div class="cat-bar">
          <button type="button" class="nav-arrow" id="btnScrollLeft" aria-label="Geser Kiri">‹</button>
          <div class="cat-pills" id="catPills"></div>
          <button type="button" class="nav-arrow" id="btnScrollRight" aria-label="Geser Kanan">›</button>
        </div>
      </div>

      <div class="copy-toast" id="copyToast"></div>

      <div class="cmd-shell">
        <div class="list-area" id="cmdContainer"></div>
        <div class="v-scroll-bar">
          <button type="button" class="v-btn" id="btnListUp">▲ ${toSmallCaps('Atas')}</button>
          <span class="v-status" id="vScrollStatus">1 / 1</span>
          <button type="button" class="v-btn" id="btnListDown">${toSmallCaps('Bawah')} ▼</button>
        </div>
      </div>

      <div class="foot">
        <span>${toSmallCaps('Tap command untuk salin')}</span>
        <span id="prefixInfo"></span>
      </div>
    </div>
  </div>
</div>

<script>
var DATA = ${safeJson};
var activeCat = DATA.initialTag || 'all';
var searchQuery = '';
var toastTimer = null;

document.getElementById('greetText').textContent = DATA.info.greet;
document.getElementById('mDate').textContent = DATA.info.date;
document.getElementById('prefixInfo').textContent = 'Prefix: [ ' + DATA.prefix + ' ]';

// --- 0. Synthesizer Suara Hujan & Petir (Langsung Nyala Otomatis) ---
var audioCtx = null;
var rainGain = null;
var audioReady = false;

function startRainAndAudio() {
  var Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    audioCtx = new Ctx();

    var bufferSize = audioCtx.sampleRate * 3;
    var noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    var output = noiseBuffer.getChannelData(0);
    var lastOut = 0;
    for (var i = 0; i < bufferSize; i++) {
      var white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.08 * white) / 1.08;
      lastOut = output[i];
      output[i] *= 2.6;
    }

    var whiteNoise = audioCtx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    var bandpass = audioCtx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 950;
    bandpass.Q.value = 0.55;

    rainGain = audioCtx.createGain();
    rainGain.gain.value = 0.09;

    whiteNoise.connect(bandpass);
    bandpass.connect(rainGain);
    rainGain.connect(audioCtx.destination);
    whiteNoise.start(0);
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().then(function() {
      audioReady = true;
      if (rainGain) rainGain.gain.setTargetAtTime(0.09, audioCtx.currentTime, 0.08);
    }).catch(function() {});
  } else if (audioCtx.state === 'running') {
    audioReady = true;
    if (rainGain) rainGain.gain.setTargetAtTime(0.09, audioCtx.currentTime, 0.08);
  }

  return audioCtx;
}

function triggerThunderSound(intensity) {
  var ctx = startRainAndAudio();
  if (!ctx || ctx.state !== 'running') return;

  var now = ctx.currentTime;
  var dur = intensity === 'mega' ? 2.8 : 1.7;
  var peak = intensity === 'mega' ? 0.55 : 0.28;

  var osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(intensity === 'mega' ? 68 : 82, now);
  osc.frequency.exponentialRampToValueAtTime(24, now + dur);

  var lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.setValueAtTime(intensity === 'mega' ? 210 : 165, now);
  lowpass.frequency.exponentialRampToValueAtTime(45, now + dur);

  var len = Math.floor(ctx.sampleRate * dur);
  var buf = ctx.createBuffer(1, len, ctx.sampleRate);
  var ch = buf.getChannelData(0);
  for (var i = 0; i < len; i++) {
    var t = i / len;
    var crack = i < ctx.sampleRate * 0.12 ? (1 - i / (ctx.sampleRate * 0.12)) * 1.4 : 0.35;
    var rumbleEnv = Math.pow(1 - t, 1.55) * (0.65 + 0.35 * Math.sin(t * 28));
    ch[i] = (Math.random() * 2 - 1) * (crack + rumbleEnv);
  }

  var noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = buf;

  var thunderFilter = ctx.createBiquadFilter();
  thunderFilter.type = 'lowpass';
  thunderFilter.frequency.setValueAtTime(intensity === 'mega' ? 420 : 280, now);
  thunderFilter.frequency.exponentialRampToValueAtTime(65, now + dur);

  var gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(peak, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

  osc.connect(lowpass);
  lowpass.connect(gain);

  noiseSrc.connect(thunderFilter);
  thunderFilter.connect(gain);

  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + dur + 0.05);
  noiseSrc.start(now);
  noiseSrc.stop(now + dur + 0.05);
}

startRainAndAudio();
['pointerdown', 'touchstart', 'click', 'keydown'].forEach(function(evName) {
  window.addEventListener(evName, function onFirstGesture() {
    startRainAndAudio();
    if (!audioReady) {
      triggerThunderSound('normal');
    }
    window.removeEventListener(evName, onFirstGesture);
  }, { passive: true });
});

// --- 1. Hujan Badai & Petir Gede Slow-Mo ---
var cardEl = document.getElementById('menuCard');
var bgCanvas = document.getElementById('bgCanvas');
var bgCtx = bgCanvas.getContext('2d');
var drops = [];
var bolts = [];
var streakLines = [];
var flashAlpha = 0;
var nextStrikeAt = 0.5;
var cardW = 380;
var cardH = 520;

function resizeBg() {
  var rect = cardEl.getBoundingClientRect();
  cardW = Math.max(260, Math.floor(rect.width || 380));
  cardH = Math.max(380, Math.floor(rect.height || 520));
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  bgCanvas.width = Math.floor(cardW * dpr);
  bgCanvas.height = Math.floor(cardH * dpr);
  bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function initRainAndStreaks() {
  drops = [];
  for (var i = 0; i < 130; i++) {
    drops.push({
      x: Math.random() * cardW,
      y: Math.random() * cardH,
      len: 13 + Math.random() * 19,
      vy: 480 + Math.random() * 340,
      vx: -68 - Math.random() * 36,
      alpha: 0.18 + Math.random() * 0.28
    });
  }

  streakLines = [];
  for (var s = 0; s < 24; s++) {
    streakLines.push({
      x: (s + 0.5) * (cardW / 24) + (Math.random() - 0.5) * 20,
      yTop: Math.random() * (cardH * 0.22),
      yBot: cardH * (0.55 + Math.random() * 0.43),
      tilt: (Math.random() - 0.5) * 52,
      baseAlpha: 0.14 + Math.random() * 0.16
    });
  }
}

function createBolt(w, h, isMega) {
  var mainPts = [];
  var branchPts = [];
  var x = w * (0.12 + Math.random() * 0.76);
  var y = 0;
  var segments = isMega ? 15 : 11;
  var stepY = h / segments;
  mainPts.push({ x: x, y: y });

  for (var i = 1; i <= segments; i++) {
    x += (Math.random() - 0.5) * (isMega ? 92 : 68);
    y = i * stepY;
    mainPts.push({ x: x, y: y });

    var branchStep = isMega ? 2 : 3;
    if (i % branchStep === 0 && i < segments) {
      var bx = x;
      var by = y;
      var sub = [{ x: bx, y: by }];
      var dir = Math.random() < 0.5 ? -1 : 1;
      var subLen = isMega ? 5 : 3;
      for (var b = 1; b <= subLen; b++) {
        bx += dir * (16 + Math.random() * 24) + (Math.random() - 0.5) * 14;
        by += stepY * 0.62;
        sub.push({ x: bx, y: by });
      }
      branchPts.push(sub);
    }
  }

  return {
    main: mainPts,
    branches: branchPts,
    alpha: 1,
    isMega: !!isMega,
    decayRate: isMega ? 0.968 : 0.915,
    coreWidth: isMega ? 3.8 : 2.2,
    glowWidth: isMega ? 16 : 9
  };
}

function drawPolyline(ctx, pts, color, width) {
  if (!pts || pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (var i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function drawBoltObj(ctx, bolt) {
  if (!bolt || bolt.alpha <= 0.008) return;
  ctx.save();
  ctx.lineJoin = 'miter';
  ctx.lineCap = 'round';
  drawPolyline(ctx, bolt.main, 'rgba(14, 165, 233, ' + (bolt.alpha * 0.5).toFixed(3) + ')', bolt.glowWidth);
  drawPolyline(ctx, bolt.main, 'rgba(125, 211, 252, ' + (bolt.alpha * 0.82).toFixed(3) + ')', bolt.coreWidth * 2.1);
  drawPolyline(ctx, bolt.main, 'rgba(255, 255, 255, ' + Math.min(1, bolt.alpha * 1.15).toFixed(3) + ')', bolt.coreWidth);

  for (var b = 0; b < bolt.branches.length; b++) {
    drawPolyline(ctx, bolt.branches[b], 'rgba(56, 189, 248, ' + (bolt.alpha * 0.58).toFixed(3) + ')', bolt.isMega ? 6.5 : 4);
    drawPolyline(ctx, bolt.branches[b], 'rgba(240, 249, 255, ' + (bolt.alpha * 0.95).toFixed(3) + ')', bolt.isMega ? 1.8 : 1.3);
  }
  ctx.restore();
}

var lastFrameTime = performance.now();
var elapsedSim = 0;

function renderBg(now) {
  var dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
  lastFrameTime = now;
  elapsedSim += dt;

  bgCtx.clearRect(0, 0, cardW, cardH);

  var hasMegaActive = false;
  for (var m = 0; m < bolts.length; m++) {
    if (bolts[m].isMega && bolts[m].alpha > 0.08) {
      hasMegaActive = true;
      break;
    }
  }

  if (elapsedSim >= nextStrikeAt) {
    var isMega = Math.random() < 0.48;
    bolts.push(createBolt(cardW, cardH, isMega));
    if (isMega) {
      bolts.push(createBolt(cardW, cardH, false));
      flashAlpha = 0.42;
      triggerThunderSound('mega');
      nextStrikeAt = elapsedSim + 2.4 + Math.random() * 2.2;
    } else {
      flashAlpha = 0.24;
      triggerThunderSound('normal');
      nextStrikeAt = elapsedSim + 1.4 + Math.random() * 1.8;
    }
  }

  var slowPulse = 0.72 + 0.28 * Math.sin(elapsedSim * (hasMegaActive ? 3.2 : 7.5));
  var megaBoost = hasMegaActive ? 0.24 : 0;
  bgCtx.save();
  bgCtx.lineWidth = hasMegaActive ? 1.5 : 1.1;
  for (var s = 0; s < streakLines.length; s++) {
    var st = streakLines[s];
    var wave = 0.5 + 0.5 * Math.sin(elapsedSim * (hasMegaActive ? 1.8 : 4.2) + s * 0.9);
    var a = (st.baseAlpha * (0.45 + 0.55 * wave) + flashAlpha * 0.75 + megaBoost * wave) * slowPulse;
    bgCtx.strokeStyle = 'rgba(186, 230, 253, ' + Math.min(0.8, a).toFixed(3) + ')';
    bgCtx.beginPath();
    bgCtx.moveTo(st.x, st.yTop);
    bgCtx.lineTo(st.x + st.tilt * Math.sin(elapsedSim * (hasMegaActive ? 0.9 : 2.0) + s), st.yBot);
    bgCtx.stroke();
  }
  bgCtx.restore();

  if (flashAlpha > 0.002) {
    bgCtx.fillStyle = 'rgba(186, 230, 253, ' + flashAlpha.toFixed(3) + ')';
    bgCtx.fillRect(0, 0, cardW, cardH);
    flashAlpha *= hasMegaActive ? 0.91 : 0.8;
  }

  for (var k = bolts.length - 1; k >= 0; k--) {
    drawBoltObj(bgCtx, bolts[k]);
    bolts[k].alpha *= bolts[k].decayRate;
    if (bolts[k].alpha <= 0.008) {
      bolts.splice(k, 1);
    }
  }

  var rainSlow = hasMegaActive ? 0.55 : 1;
  bgCtx.lineWidth = 1.25;
  for (var i = 0; i < drops.length; i++) {
    var d = drops[i];
    d.x += d.vx * dt * rainSlow;
    d.y += d.vy * dt * rainSlow;
    if (d.y > cardH + 16) {
      d.y = -14;
      d.x = Math.random() * (cardW + 60);
    }
    if (d.x < -16) {
      d.x = cardW + 8;
    }
    bgCtx.strokeStyle = 'rgba(125, 211, 252, ' + Math.min(0.85, d.alpha + flashAlpha * 0.4).toFixed(2) + ')';
    bgCtx.beginPath();
    bgCtx.moveTo(d.x, d.y);
    bgCtx.lineTo(d.x + d.vx * 0.025, d.y + d.len);
    bgCtx.stroke();
  }

  requestAnimationFrame(renderBg);
}

resizeBg();
initRainAndStreaks();
requestAnimationFrame(renderBg);

window.addEventListener('resize', function() {
  resizeBg();
  initRainAndStreaks();
});

// --- 2. Real-Time Uptime & Waktu WIB (HH:MM:SS Aman) ---
var uptimeSec = Math.max(0, Math.floor(Number(DATA.info.uptimeSec) || 0));
var clockOffsetMs = Number(DATA.info.serverNowMs) ? (Number(DATA.info.serverNowMs) - Date.now()) : 0;
var mUptimeEl = document.getElementById('mUptime');
var mTimeEl = document.getElementById('mTime');

function pad2(n) {
  var num = Math.floor(Number(n) || 0);
  return num < 10 ? '0' + num : String(num);
}

function formatHms(sec) {
  var s = Math.max(0, Math.floor(sec));
  var h = Math.floor(s / 3600);
  var m = Math.floor((s % 3600) / 60);
  var r = s % 60;
  return pad2(h) + ':' + pad2(m) + ':' + pad2(r);
}

function formatWibTime(nowMs) {
  var wib = new Date(Number(nowMs) + 7 * 3600000);
  return pad2(wib.getUTCHours()) + ':' + pad2(wib.getUTCMinutes()) + ':' + pad2(wib.getUTCSeconds());
}

function tickClock() {
  uptimeSec += 1;
  mUptimeEl.textContent = formatHms(uptimeSec);
  mTimeEl.textContent = formatWibTime(Date.now() + clockOffsetMs);
}

mUptimeEl.textContent = formatHms(uptimeSec);
mTimeEl.textContent = formatWibTime(Date.now() + clockOffsetMs);
setInterval(tickClock, 1000);

// --- 3. Salin Command Saat Ditekan ---
var toastEl = document.getElementById('copyToast');

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(function() {
    toastEl.classList.remove('show');
  }, 1800);
}

function copyTextToClipboard(text, btnEl) {
  var done = function() {
    if (btnEl) {
      btnEl.classList.add('copied');
      setTimeout(function() { btnEl.classList.remove('copied'); }, 650);
    }
    showToast('Tersalin: ' + text + ' (tinggal tempel)');
  };

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    navigator.clipboard.writeText(text).then(done).catch(function() {
      fallbackCopy(text, done);
    });
  } else {
    fallbackCopy(text, done);
  }
}

function fallbackCopy(text, done) {
  try {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  } catch (e) {}
  done();
}

// --- 4. Scroll Samping Kategori ---
var pillsEl = document.getElementById('catPills');
var listEl = document.getElementById('cmdContainer');
var searchEl = document.getElementById('searchCmd');
var btnLeft = document.getElementById('btnScrollLeft');
var btnRight = document.getElementById('btnScrollRight');
var btnListUp = document.getElementById('btnListUp');
var btnListDown = document.getElementById('btnListDown');
var vScrollStatus = document.getElementById('vScrollStatus');

function updateListScrollStatus() {
  var maxScroll = Math.max(0, listEl.scrollHeight - listEl.clientHeight);
  if (maxScroll <= 2) {
    vScrollStatus.textContent = '1 / 1';
    return;
  }
  var totalPages = Math.max(1, Math.ceil(listEl.scrollHeight / Math.max(1, listEl.clientHeight)));
  var currentPage = Math.min(totalPages, Math.max(1, Math.round(listEl.scrollTop / Math.max(1, listEl.clientHeight)) + 1));
  vScrollStatus.textContent = currentPage + ' / ' + totalPages;
}

function scrollListBy(delta) {
  var maxScroll = Math.max(0, listEl.scrollHeight - listEl.clientHeight);
  var nextTop = Math.max(0, Math.min(maxScroll, listEl.scrollTop + delta));
  if (typeof listEl.scrollTo === 'function') {
    listEl.scrollTo({ top: nextTop, behavior: 'smooth' });
  } else {
    listEl.scrollTop = nextTop;
  }
  setTimeout(updateListScrollStatus, 180);
}

btnListUp.addEventListener('click', function() {
  scrollListBy(-175);
});

btnListDown.addEventListener('click', function() {
  scrollListBy(175);
});

listEl.addEventListener('scroll', updateListScrollStatus);

function scrollPillsBy(delta) {
  var nextLeft = pillsEl.scrollLeft + delta;
  if (typeof pillsEl.scrollTo === 'function') {
    pillsEl.scrollTo({ left: nextLeft, behavior: 'smooth' });
  } else {
    pillsEl.scrollLeft = nextLeft;
  }
}

btnLeft.addEventListener('click', function() {
  scrollPillsBy(-140);
});

btnRight.addEventListener('click', function() {
  scrollPillsBy(140);
});

var isPointerDown = false;
var startX = 0;
var startScrollLeft = 0;
var movedDistance = 0;

pillsEl.addEventListener('pointerdown', function(e) {
  isPointerDown = true;
  movedDistance = 0;
  startX = e.clientX;
  startScrollLeft = pillsEl.scrollLeft;
  pillsEl.classList.add('dragging');
});

window.addEventListener('pointermove', function(e) {
  if (!isPointerDown) return;
  var dx = e.clientX - startX;
  movedDistance = Math.max(movedDistance, Math.abs(dx));
  pillsEl.scrollLeft = startScrollLeft - dx;
});

window.addEventListener('pointerup', function() {
  if (!isPointerDown) return;
  isPointerDown = false;
  pillsEl.classList.remove('dragging');
});

function renderPills() {
  var prevScroll = pillsEl.scrollLeft;
  var html = '';
  for (var i = 0; i < DATA.categoriesData.length; i++) {
    var cat = DATA.categoriesData[i];
    var isAct = cat.key === activeCat ? ' active' : '';
    html += '<button type="button" class="pill' + isAct + '" data-cat="' + cat.key + '">' + cat.label + '</button>';
  }
  pillsEl.innerHTML = html;
  pillsEl.scrollLeft = prevScroll;

  pillsEl.querySelectorAll('.pill').forEach(function(btn) {
    btn.addEventListener('click', function() {
      if (movedDistance > 8) return;
      activeCat = btn.getAttribute('data-cat');
      renderPills();
      renderCommands();
      var activeBtn = pillsEl.querySelector('.pill.active');
      if (activeBtn) {
        var targetLeft = activeBtn.offsetLeft - (pillsEl.clientWidth / 2) + (activeBtn.clientWidth / 2);
        if (typeof pillsEl.scrollTo === 'function') {
          pillsEl.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
        } else {
          pillsEl.scrollLeft = Math.max(0, targetLeft);
        }
      }
    });
  });
}

function renderCommands() {
  var q = searchQuery.trim().toLowerCase();
  var html = '';

  for (var i = 0; i < DATA.categoriesData.length; i++) {
    var cat = DATA.categoriesData[i];
    if (cat.key === 'all') continue;
    if (!q && activeCat !== 'all' && cat.key !== activeCat) continue;

    var matched = [];
    for (var j = 0; j < cat.items.length; j++) {
      var it = cat.items[j];
      if (!q || it.display.toLowerCase().indexOf(q) !== -1 || it.copyCmd.toLowerCase().indexOf(q) !== -1 || cat.label.toLowerCase().indexOf(q) !== -1) {
        matched.push(it);
      }
    }

    if (matched.length === 0) continue;

    html += '<div class="cat-group">';
    html += '<div class="cat-title"><span>' + cat.label + '</span><span>' + matched.length + '</span></div>';
    html += '<div class="cmd-list">';
    for (var k = 0; k < matched.length; k++) {
      var m = matched[k];
      html += '<button type="button" class="cmd-chip" data-copy="' + m.copyCmd.replace(/"/g, '&quot;') + '">' +
        '<span class="cmd-txt">' + m.display + '</span>' +
        (m.flags ? '<span class="cmd-flag">' + m.flags + '</span>' : '') +
      '</button>';
    }
    html += '</div></div>';
  }

  if (!html) {
    html = '<div class="cat-group" style="text-align:center;color:#94a3b8;font-size:11px;">' + DATA.info.emptyText + '</div>';
  }

  listEl.innerHTML = html;
  listEl.scrollTop = 0;
  updateListScrollStatus();
  resizeBg();

  listEl.querySelectorAll('.cmd-chip').forEach(function(chip) {
    chip.addEventListener('click', function() {
      var toCopy = chip.getAttribute('data-copy') || '';
      if (toCopy) {
        copyTextToClipboard(toCopy, chip);
      }
    });
  });
}

searchEl.addEventListener('input', function() {
  searchQuery = searchEl.value || '';
  renderCommands();
});

renderPills();
renderCommands();
</script>
</body>`;
}

let handler = async (m, { conn, usedPrefix: _p = '.', args = [], command = 'menu' }) => {
	try {
		if (!global.db) global.db = { data: { users: {} } };
		if (!global.db.data) global.db.data = { users: {} };
		if (!global.db.data.users) global.db.data.users = {};

		if (!global.db.data.users[m.sender]) {
			global.db.data.users[m.sender] = { exp: 0, limit: 10, level: 1, role: 'Beginner', name: '', registered: false };
		}

		const phoneDigits = String(m.sender || '').split('@')[0];
		let rawName =
			m.pushName ||
			m.name ||
			global.db.data.users[m.sender]?.name ||
			(typeof conn?.getName === 'function' ? await Promise.resolve(conn.getName(m.sender)).catch(() => '') : '') ||
			'';
		rawName = String(rawName).trim();

		const hasValidName = rawName && rawName !== phoneDigits && !/^\+?\d{7,}$/.test(rawName);
		let name = `@${hasValidName ? rawName : phoneDigits}`;

		let teks = String(args[0] || '').toLowerCase().trim();

		if (teks && !Object.prototype.hasOwnProperty.call(allTags, teks)) {
			return m.reply(`${toSmallCaps(`Kategori "${teks}" tidak tersedia.`)}\n${toSmallCaps('Ketik')} *${_p}${command}* ${toSmallCaps('untuk melihat daftar menu.')}`);
		}

		let wibDate = new Date(Date.now() + 7 * 3600000);
		let dd = String(wibDate.getUTCDate()).padStart(2, '0');
		let mm = String(wibDate.getUTCMonth() + 1).padStart(2, '0');
		let yyyy = wibDate.getUTCFullYear();
		let date = `${dd}/${mm}/${yyyy}`;

		const pluginsObj = global.plugins || {};
		let help = Object.values(pluginsObj)
			.filter(plugin => plugin && !plugin.disabled)
			.map(plugin => ({
				help: Array.isArray(plugin.help) ? plugin.help : (plugin.help ? [plugin.help] : []),
				tags: Array.isArray(plugin.tags) ? plugin.tags : (plugin.tags ? [plugin.tags] : []),
				prefix: 'customPrefix' in plugin,
				limit: plugin.limit,
				premium: plugin.premium,
			}))
			.filter(plugin => plugin.help.length && plugin.help[0]);

		const formatFlags = (menu) => {
			let flags = [];
			if (menu.limit) flags.push('[L]');
			if (menu.premium) flags.push('[P]');
			return flags.join(' ');
		};

		const categoriesData = [];
		for (let tag of arrayMenu) {
			if (!Object.prototype.hasOwnProperty.call(allTags, tag)) continue;
			const label = toSmallCaps(tag === 'all' ? 'all menu' : `menu ${allTags[tag]}`);

			if (tag === 'all') {
				categoriesData.push({ key: 'all', label, items: [] });
				continue;
			}

			const categoryCommands = help.filter(menu => Array.isArray(menu.tags) && menu.tags.includes(tag));
			const items = [];
			for (let menu of categoryCommands) {
				for (let cmd of menu.help) {
					let rawCmd = menu.prefix ? cmd : _p + cmd;
					let cleanCopyCmd = String(rawCmd).trim().split(/\s+/)[0];
					items.push({
						display: toSmallCaps(rawCmd),
						copyCmd: cleanCopyCmd,
						flags: formatFlags(menu)
					});
				}
			}

			items.sort((a, b) => a.display.localeCompare(b.display));
			categoriesData.push({ key: tag, label, items });
		}

		const info = {
			greet: `${toSmallCaps('Halo')} ${name} • ${toSmallCaps('Tap command untuk menyalin')}`,
			uptimeSec: Math.floor(process.uptime()),
			serverNowMs: Date.now(),
			date,
			emptyText: toSmallCaps('Perintah tidak ditemukan.')
		};

		const html = buildRichMenuHtml({
			info,
			categoriesData,
			initialTag: teks || 'all',
			prefix: _p
		});

		const rich = new AIRich(conn);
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
			messageText: 'ZIA-MULTIDIVICE MENU',
		};

		rich._addContent(section, submessage);

		await rich.send(m.chat, {
			quoted: m,
			mentions: [m.sender],
		});
	} catch (e) {
		console.error('[MENU ERROR]', e);
		await m.reply(`Maaf, menu error: ${e.message}`);
	}
};

handler.help = ['menu'];
handler.tags = ['main'];
handler.command = /^menu$/i;
handler.exp = 3;

module.exports = handler;