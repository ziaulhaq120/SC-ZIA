'use strict';

const os = require('os');
const { AIRich } = require('../lib/messagebuilder.js');

function buildMonitorHtml(stats) {
	const safeJson = JSON.stringify(stats).replace(/</g, '\\u003c');

	return `<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;user-select:none}
html,body{margin:0;padding:0;background:transparent;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#f1f5f9;overflow-x:hidden;width:100%;}
.wrap{width:100%;max-width:420px;margin:0 auto;padding:8px;}

/* Kartu Utama sebagai Wadah Bodi & Background Hujan/Petir */
.card{position:relative;width:100%;background:linear-gradient(180deg,rgba(7,10,22,.92) 0%,rgba(3,5,13,.97) 100%);border:1.5px solid rgba(56,189,248,.38);border-radius:18px;overflow:hidden;box-shadow:0 12px 30px rgba(0,0,0,.9);}
#bgCanvas{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;display:block;}

.content-layer{position:relative;z-index:2;}
.top{padding:12px 14px;background:rgba(19,25,45,.76);border-bottom:1px solid rgba(148,163,184,.16);display:flex;justify-content:space-between;align-items:center;gap:8px;}
.brand{display:flex;flex-direction:column;gap:2px;min-width:0;}
.brand-title{font-size:14.5px;font-weight:900;letter-spacing:.7px;color:#f8fafc;white-space:nowrap;}
.brand-sub{font-size:9.5px;color:#94a3b8;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.badge{display:inline-flex;align-items:center;gap:5px;background:rgba(34,197,94,.14);border:1px solid rgba(34,197,94,.45);color:#4ade80;font-size:9.5px;font-weight:800;padding:4px 9px;border-radius:99px;flex-shrink:0;}
.dot{width:6.5px;height:6.5px;border-radius:50%;background:#4ade80;box-shadow:0 0 8px #4ade80;animation:pulseDot 1.1s infinite alternate;}
@keyframes pulseDot{from{transform:scale(.85);opacity:.65}to{transform:scale(1.15);opacity:1}}

.body{padding:12px;}

/* Timer Runtime Utama Rapi */
.runtime-banner{background:rgba(9,13,24,.72);border:1px solid rgba(56,189,248,.28);border-radius:14px;padding:10px 12px;margin-bottom:10px;display:flex;flex-direction:column;gap:7px;}
.rt-top{display:flex;justify-content:space-between;align-items:baseline;gap:6px;flex-wrap:wrap;}
.rt-tag{font-size:9.5px;font-weight:800;letter-spacing:.6px;color:#38bdf8;text-transform:uppercase;}
.rt-sub{font-size:9.5px;color:#94a3b8;}
.rt-clock{font-family:'Courier New',Consolas,monospace;font-size:15px;font-weight:900;color:#f8fafc;background:rgba(15,23,42,.82);border:1px solid rgba(148,163,184,.22);padding:7px 10px;border-radius:10px;letter-spacing:.5px;text-align:center;width:100%;}

/* Grid Metrik CPU & Respon */
.hero{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-bottom:10px;}
.hero-box{background:rgba(11,15,28,.72);border:1px solid rgba(148,163,184,.16);border-radius:14px;padding:10px 11px;min-width:0;}
.h-label{font-size:9px;color:#94a3b8;font-weight:800;letter-spacing:.4px;text-transform:uppercase;margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.h-val{font-size:19px;font-weight:900;color:#38bdf8;line-height:1.15;white-space:nowrap;}
.h-val.green{color:#4ade80;}
.h-val.amber{color:#fbbf24;}
.h-note{font-size:9px;color:#7c88a6;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.spark-wrap{margin-top:6px;height:24px;width:100%;border-radius:6px;overflow:hidden;background:rgba(15,23,42,.65);}
.spark-wrap canvas{width:100%;height:100%;display:block;}

/* Bar RAM & Memori Real-Time */
.bar-card{background:rgba(11,15,28,.72);border:1px solid rgba(148,163,184,.16);border-radius:14px;padding:10px 12px;margin-bottom:10px;}
.bar-head{display:flex;justify-content:space-between;align-items:center;font-size:10.5px;font-weight:800;color:#e2e8f0;margin-bottom:6px;gap:6px;flex-wrap:wrap;}
.bar-track{width:100%;height:7px;background:rgba(30,41,59,.9);border-radius:99px;overflow:hidden;}
.bar-fill{height:100%;border-radius:99px;background:linear-gradient(90deg,#22c55e,#38bdf8,#a855f7);transition:width .45s ease;}
.bar-sub{display:flex;justify-content:space-between;font-size:9.5px;color:#94a3b8;margin-top:6px;flex-wrap:wrap;gap:4px;}

/* Spesifikasi & Uptime Server */
.spec-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}
.spec-item{background:rgba(11,15,28,.72);border:1px solid rgba(148,163,184,.15);border-radius:12px;padding:8px 9px;min-width:0;}
.s-k{font-size:8.5px;color:#7c88a6;font-weight:800;text-transform:uppercase;margin-bottom:2px;}
.s-v{font-size:11.5px;color:#f8fafc;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.s-v.mono{font-family:'Courier New',Consolas,monospace;color:#fde047;font-size:9.5px;letter-spacing:-.2px;}

.foot{margin-top:10px;display:flex;justify-content:flex-end;align-items:center;}
.live-note{font-size:9.5px;color:#94a3b8;text-align:right;}
</style>
<body>
<div class="wrap">
  <div class="card" id="monitorCard">
    <canvas id="bgCanvas"></canvas>

    <div class="content-layer">
      <div class="top">
        <div class="brand">
          <div class="brand-title">SERVER MONITOR</div>
          <div class="brand-sub" id="sysSub">${stats.osInfo} • ${stats.arch}</div>
        </div>
        <div class="badge"><span class="dot"></span>LIVE</div>
      </div>

      <div class="body">
        <div class="runtime-banner">
          <div class="rt-top">
            <div class="rt-tag">BOT RUNNING TIME</div>
            <div class="rt-sub">Hari : Jam : Menit : Detik</div>
          </div>
          <div class="rt-clock" id="botClock">00H : 00J : 00M : 00S</div>
        </div>

        <div class="hero">
          <div class="hero-box">
            <div class="h-label">CPU Load</div>
            <div class="h-val amber" id="cpuVal">${stats.loadAvg}%</div>
            <div class="h-note">${stats.cpuCores} Core • ${stats.cpuModel}</div>
            <div class="spark-wrap"><canvas id="cpuSpark"></canvas></div>
          </div>
          <div class="hero-box">
            <div class="h-label">Ping / Respon</div>
            <div class="h-val green" id="pingVal">${stats.latency} ms</div>
            <div class="h-note">Latensi pesan & UI</div>
            <div class="spark-wrap"><canvas id="pingSpark"></canvas></div>
          </div>
        </div>

        <div class="bar-card">
          <div class="bar-head">
            <span>RAM Real-Time</span>
            <span id="ramSummary">${stats.ramUsedGb} / ${stats.ramTotalGb} GB (${stats.ramPercent}%)</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" id="ramBar" style="width:${stats.ramPercent}%"></div>
          </div>
          <div class="bar-sub">
            <span id="heapText">Heap: ${stats.heapUsed} MB</span>
            <span id="rssText">RSS: ${stats.rssMem} MB</span>
          </div>
        </div>

        <div class="spec-grid">
          <div class="spec-item">
            <div class="s-k">Server Uptime</div>
            <div class="s-v mono" id="sysClock">00H:00J:00M:00S</div>
          </div>
          <div class="spec-item">
            <div class="s-k">Runtime</div>
            <div class="s-v">${stats.nodeInfo}</div>
          </div>
          <div class="spec-item">
            <div class="s-k">Platform</div>
            <div class="s-v">${stats.platform}</div>
          </div>
          <div class="spec-item">
            <div class="s-k">Status Memori</div>
            <div class="s-v" id="memState" style="color:#4ade80;">Stabil</div>
          </div>
        </div>

        <div class="foot">
          <div class="live-note" id="tickInfo">Live tick #0</div>
        </div>
      </div>
    </div>
  </div>
</div>

<script>
var INIT = ${safeJson};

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
      output[i] = (lastOut + 0.085 * white) / 1.085;
      lastOut = output[i];
      output[i] *= 2.8;
    }

    var whiteNoise = audioCtx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    var bandpass = audioCtx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 1050;
    bandpass.Q.value = 0.5;

    rainGain = audioCtx.createGain();
    rainGain.gain.value = 0.11;

    whiteNoise.connect(bandpass);
    bandpass.connect(rainGain);
    rainGain.connect(audioCtx.destination);
    whiteNoise.start(0);
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().then(function() {
      audioReady = true;
      if (rainGain) rainGain.gain.setTargetAtTime(0.11, audioCtx.currentTime, 0.08);
    }).catch(function() {});
  } else if (audioCtx.state === 'running') {
    audioReady = true;
    if (rainGain) rainGain.gain.setTargetAtTime(0.11, audioCtx.currentTime, 0.08);
  }

  return audioCtx;
}

function triggerThunderSound(intensity) {
  var ctx = startRainAndAudio();
  if (!ctx || ctx.state !== 'running') return;

  var now = ctx.currentTime;
  var dur = intensity === 'mega' ? 3.2 : 1.9;
  var peak = intensity === 'mega' ? 0.72 : 0.4;

  var osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(intensity === 'mega' ? 76 : 92, now);
  osc.frequency.exponentialRampToValueAtTime(20, now + dur);

  var lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.setValueAtTime(intensity === 'mega' ? 240 : 185, now);
  lowpass.frequency.exponentialRampToValueAtTime(42, now + dur);

  var len = Math.floor(ctx.sampleRate * dur);
  var buf = ctx.createBuffer(1, len, ctx.sampleRate);
  var ch = buf.getChannelData(0);
  for (var i = 0; i < len; i++) {
    var t = i / len;
    var crack = i < ctx.sampleRate * 0.16 ? (1 - i / (ctx.sampleRate * 0.16)) * 1.85 : 0.45;
    var rumbleEnv = Math.pow(1 - t, 1.45) * (0.7 + 0.3 * Math.sin(t * 32));
    ch[i] = (Math.random() * 2 - 1) * (crack + rumbleEnv);
  }

  var noiseSrc = audioCtx.createBufferSource();
  noiseSrc.buffer = buf;

  var thunderFilter = ctx.createBiquadFilter();
  thunderFilter.type = 'lowpass';
  thunderFilter.frequency.setValueAtTime(intensity === 'mega' ? 520 : 340, now);
  thunderFilter.frequency.exponentialRampToValueAtTime(60, now + dur);

  var gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(peak, now + 0.02);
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

// --- 1. Hujan Badai & Petir Keras Bercabang-Cabang ---
var cardEl = document.getElementById('monitorCard');
var bgCanvas = document.getElementById('bgCanvas');
var bgCtx = bgCanvas.getContext('2d');
var drops = [];
var bolts = [];
var streakLines = [];
var flashAlpha = 0;
var nextStrikeAt = 0.45;
var cardW = 380;
var cardH = 480;

function resizeBg() {
  var rect = cardEl.getBoundingClientRect();
  cardW = Math.max(260, Math.floor(rect.width || 380));
  cardH = Math.max(360, Math.floor(rect.height || 480));
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  bgCanvas.width = Math.floor(cardW * dpr);
  bgCanvas.height = Math.floor(cardH * dpr);
  bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function initRainAndStreaks() {
  drops = [];
  for (var i = 0; i < 135; i++) {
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
  for (var s = 0; s < 26; s++) {
    streakLines.push({
      x: (s + 0.5) * (cardW / 26) + (Math.random() - 0.5) * 20,
      yTop: Math.random() * (cardH * 0.22),
      yBot: cardH * (0.55 + Math.random() * 0.43),
      tilt: (Math.random() - 0.5) * 56,
      baseAlpha: 0.15 + Math.random() * 0.18
    });
  }
}

function spawnBranch(startX, startY, dir, stepY, depth, maxDepth, list) {
  if (depth > maxDepth) return;
  var bx = startX;
  var by = startY;
  var pts = [{ x: bx, y: by }];
  var steps = Math.max(2, 5 - depth);

  for (var s = 1; s <= steps; s++) {
    bx += dir * (16 + Math.random() * 24) + (Math.random() - 0.5) * 18;
    by += stepY * (0.58 + Math.random() * 0.2);
    pts.push({ x: bx, y: by });

    if (depth < maxDepth && s % 2 === 0 && Math.random() < 0.72) {
      var subDir = Math.random() < 0.5 ? -dir : dir;
      spawnBranch(bx, by, subDir, stepY * 0.85, depth + 1, maxDepth, list);
    }
  }

  list.push({ pts: pts, depth: depth });
}

function createBolt(w, h, isMega) {
  var mainPts = [];
  var branchPts = [];
  var x = w * (0.12 + Math.random() * 0.76);
  var y = 0;
  var segments = isMega ? 16 : 12;
  var stepY = h / segments;
  mainPts.push({ x: x, y: y });

  for (var i = 1; i <= segments; i++) {
    x += (Math.random() - 0.5) * (isMega ? 98 : 74);
    y = i * stepY;
    mainPts.push({ x: x, y: y });

    var branchChance = isMega ? 0.75 : 0.45;
    if (i < segments && (i % 2 === 0 || Math.random() < branchChance)) {
      var dir = Math.random() < 0.5 ? -1 : 1;
      spawnBranch(x, y, dir, stepY, 1, isMega ? 3 : 2, branchPts);
    }
  }

  return {
    main: mainPts,
    branches: branchPts,
    alpha: 1,
    isMega: !!isMega,
    decayRate: isMega ? 0.965 : 0.91,
    coreWidth: isMega ? 4.2 : 2.5,
    glowWidth: isMega ? 18 : 11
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

  drawPolyline(ctx, bolt.main, 'rgba(14, 165, 233, ' + (bolt.alpha * 0.55).toFixed(3) + ')', bolt.glowWidth);
  drawPolyline(ctx, bolt.main, 'rgba(125, 211, 252, ' + (bolt.alpha * 0.85).toFixed(3) + ')', bolt.coreWidth * 2.1);
  drawPolyline(ctx, bolt.main, 'rgba(255, 255, 255, ' + Math.min(1, bolt.alpha * 1.15).toFixed(3) + ')', bolt.coreWidth);

  for (var b = 0; b < bolt.branches.length; b++) {
    var br = bolt.branches[b];
    var scale = Math.max(0.45, 1 - (br.depth - 1) * 0.25);
    drawPolyline(ctx, br.pts, 'rgba(56, 189, 248, ' + (bolt.alpha * 0.62 * scale).toFixed(3) + ')', (bolt.isMega ? 6.5 : 4.2) * scale);
    drawPolyline(ctx, br.pts, 'rgba(240, 249, 255, ' + (bolt.alpha * 0.96).toFixed(3) + ')', (bolt.isMega ? 2.1 : 1.5) * scale);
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
    var isMega = Math.random() < 0.52;
    bolts.push(createBolt(cardW, cardH, isMega));
    if (isMega) {
      bolts.push(createBolt(cardW, cardH, false));
      flashAlpha = 0.46;
      triggerThunderSound('mega');
      nextStrikeAt = elapsedSim + 2.1 + Math.random() * 2.0;
    } else {
      flashAlpha = 0.28;
      triggerThunderSound('normal');
      nextStrikeAt = elapsedSim + 1.25 + Math.random() * 1.65;
    }
  }

  var slowPulse = 0.72 + 0.28 * Math.sin(elapsedSim * (hasMegaActive ? 3.2 : 7.5));
  var megaBoost = hasMegaActive ? 0.26 : 0;
  bgCtx.save();
  bgCtx.lineWidth = hasMegaActive ? 1.6 : 1.15;
  for (var s = 0; s < streakLines.length; s++) {
    var st = streakLines[s];
    var wave = 0.5 + 0.5 * Math.sin(elapsedSim * (hasMegaActive ? 1.8 : 4.2) + s * 0.9);
    var a = (st.baseAlpha * (0.45 + 0.55 * wave) + flashAlpha * 0.78 + megaBoost * wave) * slowPulse;
    bgCtx.strokeStyle = 'rgba(186, 230, 253, ' + Math.min(0.85, a).toFixed(3) + ')';
    bgCtx.beginPath();
    bgCtx.moveTo(st.x, st.yTop);
    bgCtx.lineTo(st.x + st.tilt * Math.sin(elapsedSim * (hasMegaActive ? 0.9 : 2.0) + s), st.yBot);
    bgCtx.stroke();
  }
  bgCtx.restore();

  if (flashAlpha > 0.002) {
    bgCtx.fillStyle = 'rgba(186, 230, 253, ' + flashAlpha.toFixed(3) + ')';
    bgCtx.fillRect(0, 0, cardW, cardH);
    flashAlpha *= hasMegaActive ? 0.9 : 0.8;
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

// --- 2. Waktu Jalan Real-Time (Hari : Jam : Menit : Detik) ---
var botSec = Math.floor(Number(INIT.botUptimeSec) || 0);
var sysSec = Math.floor(Number(INIT.sysUptimeSec) || 0);

function pad2(n) {
  return n < 10 ? '0' + n : String(n);
}

function formatDHMS(totalSec, compact) {
  var s = Math.max(0, Math.floor(totalSec));
  var d = Math.floor(s / 86400);
  var h = Math.floor((s % 86400) / 3600);
  var m = Math.floor((s % 3600) / 60);
  var sec = s % 60;
  var sep = compact ? ':' : ' : ';
  return pad2(d) + 'H' + sep + pad2(h) + 'J' + sep + pad2(m) + 'M' + sep + pad2(sec) + 'S';
}

var botClockEl = document.getElementById('botClock');
var sysClockEl = document.getElementById('sysClock');

function renderClocks() {
  botClockEl.textContent = formatDHMS(botSec, false);
  sysClockEl.textContent = formatDHMS(sysSec, true);
}

// --- 3. Grafik & Fluktuasi Real-Time CPU, Ping, dan RAM ---
var baseCpu = Number(INIT.loadAvg) || 18;
var basePing = Math.max(4, Number(INIT.latency) || 24);
var baseRamPct = Math.min(96, Math.max(8, Number(INIT.ramPercent) || 45));
var ramTotalGb = Number(INIT.ramTotalGb) || 4;
var baseHeap = Number(INIT.heapUsed) || 32;
var baseRss = Number(INIT.rssMem) || 64;

var cpuHistory = [];
var pingHistory = [];
for (var k = 0; k < 24; k++) {
  cpuHistory.push(Math.max(2, Math.min(99, baseCpu + (Math.random() - 0.5) * 10)));
  pingHistory.push(Math.max(2, basePing + (Math.random() - 0.5) * 14));
}

function drawSpark(canvasId, arr, strokeColor, maxCap) {
  var cvs = document.getElementById(canvasId);
  if (!cvs) return;
  var rect = cvs.getBoundingClientRect();
  var w = Math.max(50, Math.floor(rect.width || 130));
  var h = Math.max(18, Math.floor(rect.height || 24));
  if (cvs.width !== w || cvs.height !== h) {
    cvs.width = w;
    cvs.height = h;
  }
  var ctx = cvs.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  var maxVal = maxCap || Math.max.apply(null, arr.concat([10]));
  ctx.beginPath();
  for (var i = 0; i < arr.length; i++) {
    var x = (i / Math.max(1, arr.length - 1)) * (w - 4) + 2;
    var ratio = Math.min(1, Math.max(0.05, arr[i] / maxVal));
    var y = h - ratio * (h - 6) - 3;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1.8;
  ctx.stroke();
}

var cpuValEl = document.getElementById('cpuVal');
var pingValEl = document.getElementById('pingVal');
var ramSummaryEl = document.getElementById('ramSummary');
var ramBarEl = document.getElementById('ramBar');
var heapTextEl = document.getElementById('heapText');
var rssTextEl = document.getElementById('rssText');
var memStateEl = document.getElementById('memState');
var tickInfoEl = document.getElementById('tickInfo');

var tickCount = 0;

function tickRealtime() {
  botSec += 1;
  sysSec += 1;
  tickCount += 1;
  renderClocks();
  resizeBg();

  var liveCpu = Math.round(Math.max(1, Math.min(99, baseCpu + Math.sin(tickCount * 0.7) * 6 + (Math.random() - 0.5) * 7)) * 10) / 10;
  var livePing = Math.max(1, Math.round(basePing + Math.cos(tickCount * 0.6) * 5 + (Math.random() - 0.5) * 6));
  var liveRamPct = Math.round(Math.max(5, Math.min(98, baseRamPct + Math.sin(tickCount * 0.35) * 1.8 + (Math.random() - 0.5) * 1.2)) * 10) / 10;
  var liveUsedGb = ((liveRamPct / 100) * ramTotalGb).toFixed(2);
  var liveHeap = Math.max(8, baseHeap + Math.sin(tickCount * 0.5) * 2.4).toFixed(1);
  var liveRss = Math.max(16, baseRss + Math.cos(tickCount * 0.4) * 3.1).toFixed(1);

  cpuValEl.textContent = liveCpu + '%';
  pingValEl.textContent = livePing + ' ms';
  ramSummaryEl.textContent = liveUsedGb + ' / ' + ramTotalGb.toFixed(2) + ' GB (' + liveRamPct + '%)';
  ramBarEl.style.width = liveRamPct + '%';
  heapTextEl.textContent = 'Heap: ' + liveHeap + ' MB';
  rssTextEl.textContent = 'RSS: ' + liveRss + ' MB';

  if (liveRamPct > 85 || liveCpu > 85) {
    memStateEl.textContent = 'Tinggi';
    memStateEl.style.color = '#f87171';
  } else if (liveRamPct > 68 || liveCpu > 65) {
    memStateEl.textContent = 'Sedang';
    memStateEl.style.color = '#fbbf24';
  } else {
    memStateEl.textContent = 'Stabil';
    memStateEl.style.color = '#4ade80';
  }

  cpuHistory.push(liveCpu);
  if (cpuHistory.length > 24) cpuHistory.shift();

  pingHistory.push(livePing);
  if (pingHistory.length > 24) pingHistory.shift();

  drawSpark('cpuSpark', cpuHistory, '#fbbf24', 100);
  drawSpark('pingSpark', pingHistory, '#4ade80', Math.max(80, basePing * 2));

  tickInfoEl.textContent = 'Live tick #' + tickCount;
}

renderClocks();
drawSpark('cpuSpark', cpuHistory, '#fbbf24', 100);
drawSpark('pingSpark', pingHistory, '#4ade80', Math.max(80, basePing * 2));
setInterval(tickRealtime, 1000);
</script>
</body>`;
}

const handler = async (m, context = {}) => {
	const denn = context.conn || context.denn || context.shorekeeper || this;
	try {
		const rawTs = Number(m?.messageTimestamp);
		const tsMs = rawTs > 1e12 ? rawTs : rawTs * 1000;
		const latency = tsMs ? Math.max(0, Date.now() - tsMs) : 0;

		const totalMem = os.totalmem() || 1;
		const freeMem = os.freemem() || 0;
		const usedMem = Math.max(0, totalMem - freeMem);
		const ramPercent = Math.min(100, Math.max(1, Math.round((usedMem / totalMem) * 100)));

		const cpus = os.cpus() || [];
		const cpuCores = cpus.length || 1;
		const cpuModel = (cpus[0]?.model || 'CPU').replace(/\s+/g, ' ').trim().slice(0, 20);
		const load1m = os.loadavg()[0] || 0;
		const loadPercent = Math.min(100, Math.max(1, Math.round((load1m / cpuCores) * 100)));

		const stats = {
			latency,
			platform: os.platform(),
			osInfo: `${os.platform()} ${os.release()}`,
			arch: os.arch(),
			cpuCores,
			cpuModel,
			loadAvg: loadPercent,
			ramUsedGb: (usedMem / 1024 / 1024 / 1024).toFixed(2),
			ramTotalGb: (totalMem / 1024 / 1024 / 1024).toFixed(2),
			ramPercent,
			heapUsed: (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2),
			rssMem: (process.memoryUsage().rss / 1024 / 1024).toFixed(2),
			nodeInfo: `Node ${process.version}`,
			botUptimeSec: Math.floor(process.uptime()),
			sysUptimeSec: Math.floor(os.uptime()),
		};

		const html = buildMonitorHtml(stats);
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
			messageText: 'SERVER MONITOR',
		};

		rich._addContent(section, submessage);

		await rich.send(m.chat, {
			quoted: m,
		});
	} catch (e) {
		console.error('[Rich Ping Error]', e);
		if (typeof m?.reply === 'function') {
			await m.reply(`Gagal menampilkan Server Monitor: ${e.message}`);
		}
	}
};

handler.help = ['ping', 'monitor', 'serverinfo'];
handler.tags = ['tools'];
handler.command = /^(ping|pinglive|serverinfo|monitor)$/i;

module.exports = handler;