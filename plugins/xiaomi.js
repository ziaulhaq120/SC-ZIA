'use strict';

const os = require('os');
const { AIRich } = require('../lib/messagebuilder.js');

function escapeHtml(str) {
	return String(str ?? '')
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

function compactHost(name) {
	const s = String(name || 'vps-node').trim();
	if (s.length <= 12) return s;
	return `${s.slice(0, 5)}..${s.slice(-4)}`;
}

function formatDuration(sec) {
	const s = Math.max(0, Math.floor(Number(sec) || 0));
	const h = Math.floor(s / 3600);
	const m = Math.floor((s % 3600) / 60);
	const rem = s % 60;
	if (h > 0) return `${h}j ${m}m`;
	if (m > 0) return `${m}m ${rem}d`;
	return `${rem}d`;
}

function formatClockWib() {
	try {
		return new Intl.DateTimeFormat('id-ID', {
			timeZone: 'Asia/Jakarta',
			hour: '2-digit',
			minute: '2-digit',
			hour12: false,
		}).format(new Date());
	} catch (_) {
		return '12:52';
	}
}

function measureEventLoopLagMs() {
	return new Promise((resolve) => {
		const start = Date.now();
		setImmediate(() => {
			resolve(Math.max(0, Date.now() - start));
		});
	});
}

function computeSignalBarsFromHealth({ loadPerCore, ramPct, lagMs }) {
	let score = 100;
	score -= Math.min(45, Math.round(loadPerCore * 35));
	score -= Math.max(0, Math.round((ramPct - 50) * 0.8));
	score -= Math.min(30, Math.round(lagMs * 0.6));
	if (score >= 82) return 5;
	if (score >= 65) return 4;
	if (score >= 45) return 3;
	if (score >= 25) return 2;
	return 1;
}

function computeServerBatteryPct({ freePct, loadPerCore, lagMs }) {
	const penalty = Math.min(25, Math.round(loadPerCore * 18) + Math.min(10, Math.round(lagMs * 0.25)));
	const raw = freePct - Math.round(penalty * 0.25);
	return Math.min(100, Math.max(1, raw));
}

async function getVpsSpec() {
	const totalMem = os.totalmem() || 1;
	const freeMem = os.freemem() || 0;
	const usedMem = Math.max(0, totalMem - freeMem);
	const totalGb = (totalMem / (1024 ** 3)).toFixed(1).replace('.', ',');
	const usedGb = (usedMem / (1024 ** 3)).toFixed(1).replace('.', ',');
	const usedPct = Math.min(100, Math.max(1, Math.round((usedMem / totalMem) * 100)));
	const freePct = Math.min(100, Math.max(1, Math.round((freeMem / totalMem) * 100)));

	const cpus = Array.isArray(os.cpus()) ? os.cpus() : [];
	const coreCount = cpus.length || 1;
	const cpuModelRaw = cpus[0] && cpus[0].model ? String(cpus[0].model).trim() : 'VPS Processor';
	const cpuSpeedMhz = cpus[0] && cpus[0].speed ? `${cpus[0].speed}MHz` : 'Auto';

	const load1m = Array.isArray(os.loadavg()) && typeof os.loadavg()[0] === 'number'
		? os.loadavg()[0]
		: 0;
	const loadPerCore = load1m / coreCount;
	const lagMs = await measureEventLoopLagMs();
	const signalBars = computeSignalBarsFromHealth({
		loadPerCore,
		ramPct: usedPct,
		lagMs,
	});
	const batteryPct = computeServerBatteryPct({
		freePct,
		loadPerCore,
		lagMs,
	});

	const osType = os.type() || 'Linux';
	const osRelease = os.release() || '0.0.0';
	const arch = os.arch() || 'x64';
	const hostname = os.hostname() || 'vps-node';
	const shortHostname = compactHost(hostname);
	const uptimeStr = formatDuration(process.uptime());

	return {
		totalGb,
		usedGb,
		usedPct,
		freePct,
		batteryPct,
		coreCount,
		cpuModelRaw,
		cpuSpeedMhz,
		load1m: load1m.toFixed(2),
		lagMs,
		signalBars,
		osType,
		osRelease,
		arch,
		hostname,
		shortHostname,
		uptimeStr,
	};
}

function buildHyperOsFullHtml({ userName, promptText, vps }) {
	const clockStr = formatClockWib();
	const netLabel = vps.signalBars >= 4 ? '5G' : '4G';

	const mainRows = [
		{
			label: 'Nama perangkat',
			value: `${vps.shortHostname} (${vps.arch})`,
			arrow: true,
		},
		{
			label: 'Penyimpanan / RAM',
			value: `${vps.usedGb}GB/${vps.totalGb}GB (${vps.usedPct}%) • Bat ${vps.batteryPct}%`,
			arrow: true,
		},
		{
			label: 'Versi OS',
			value: `${vps.osType} • HyperOS 3.0.302.0`,
			arrow: false,
		},
		{
			label: 'Versi Android / Node',
			value: `Node ${process.version} • Up ${vps.uptimeStr}`,
			arrow: false,
		},
		{
			label: 'Update keamanan & user',
			value: `2026-10-01 • ${userName}`,
			arrow: false,
		},
	];

	const mainRowsHtml = mainRows
		.map(
			(r) => `
      <div class="hoRow">
        <span class="hoRowLbl">${escapeHtml(r.label)}</span>
        <span class="hoRowRight">
          <span class="hoRowVal">${escapeHtml(r.value)}</span>
          ${r.arrow ? '<span class="hoChevron">›</span>' : ''}
        </span>
      </div>`
		)
		.join('');

	return String.raw`
<style>
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; font-family: 'Segoe UI', Roboto, Arial, sans-serif; }
  html, body { margin: 0; padding: 0; width: 100%; max-width: 100%; overflow-x: hidden; background: transparent; }

  .hoStage {
    width: 100%;
    max-width: 100%;
    padding: 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .hoPhone {
    width: 100%;
    max-width: 312px;
    border-radius: 32px;
    padding: 8px;
    background: #181a20;
    border: 2px solid #2e3342;
  }

  .hoScreen {
    width: 100%;
    border-radius: 25px;
    overflow: hidden;
    background: linear-gradient(180deg, #2d1b54 0%, #14122b 34%, #090a0f 56%, #090a0f 100%);
    color: #f8fafc;
    display: flex;
    flex-direction: column;
    contain: layout paint;
  }

  .hoScreen.detailMode {
    background: #090a0f;
  }

  .hoStatusBar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
    padding: 8px 9px 4px;
    font-size: 8px;
    font-weight: 700;
    width: 100%;
    overflow: hidden;
  }
  .hoClock {
    flex: 0 0 auto;
    white-space: nowrap;
  }
  .hoIslandWrap {
    flex: 0 1 auto;
    display: flex;
    justify-content: center;
    align-items: center;
    min-width: 0;
    max-width: 102px;
    margin-left: 8px;
    overflow: hidden;
  }
  .hoIsland {
    width: 98px;
    max-width: 100%;
    border-radius: 15px;
    background: #06070c;
    border: 1px solid rgba(255, 255, 255, 0.14);
    padding: 3.5px 6px;
    display: flex;
    flex-direction: column;
    cursor: pointer;
    overflow: hidden;
    touch-action: manipulation;
    transform: translateZ(0) scale(1);
    transition: transform 0.2s cubic-bezier(0.2, 0.9, 0.3, 1);
  }
  .hoIsland:active {
    transform: translateZ(0) scale(0.96);
  }
  .hoIsland.expanded {
    border-radius: 12px;
    background: #0d0f18;
  }
  .hoIslandTop {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 3px;
    font-size: 7.5px;
    font-weight: 700;
    min-width: 0;
  }
  .hoIslandLeft {
    display: flex;
    align-items: center;
    gap: 3.5px;
    min-width: 0;
    overflow: hidden;
  }
  .hoIslandDot {
    width: 5px;
    height: 5px;
    border-radius: 999px;
    background: #a855f7;
    flex-shrink: 0;
  }
  .hoIslandText {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .hoLiveBadge {
    display: inline-flex;
    align-items: center;
    padding: 1.5px 3.5px;
    border-radius: 999px;
    background: rgba(168, 85, 247, 0.22);
    border: 1px solid rgba(192, 132, 252, 0.36);
    flex-shrink: 0;
  }
  .hoLiveBars {
    display: inline-flex;
    align-items: flex-end;
    gap: 1.2px;
    height: 7px;
  }
  .hoLiveBar {
    width: 1.4px;
    height: 7px;
    border-radius: 999px;
    background: #c084fc;
    transform-origin: bottom center;
    transform: scaleY(0.35);
    animation: hoWaveGpu 1.1s ease-in-out infinite;
  }
  .hoLiveBar:nth-child(2) {
    background: #38bdf8;
    animation-delay: 0.2s;
  }
  .hoLiveBar:nth-child(3) {
    background: #f472b6;
    animation-delay: 0.4s;
  }
  .hoLiveBar:nth-child(4) {
    background: #a855f7;
    animation-delay: 0.6s;
  }

  @keyframes hoWaveGpu {
    0%, 100% { transform: scaleY(0.35); }
    50% { transform: scaleY(1); }
  }

  .hoIslandSub {
    max-height: 0;
    opacity: 0;
    margin-top: 0;
    padding-top: 0;
    border-top: 1px solid transparent;
    font-size: 7px;
    line-height: 1.25;
    color: #cbd5e1;
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    transform: translateZ(0);
    transition: max-height 0.22s cubic-bezier(0.2, 0.9, 0.3, 1), opacity 0.18s ease, margin-top 0.22s cubic-bezier(0.2, 0.9, 0.3, 1), padding-top 0.22s cubic-bezier(0.2, 0.9, 0.3, 1);
  }
  .hoIsland.expanded .hoIslandSub {
    max-height: 22px;
    opacity: 1;
    margin-top: 2.5px;
    padding-top: 2.5px;
    border-top-color: rgba(255, 255, 255, 0.12);
  }

  .hoRightStatus {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: 2.5px;
    white-space: nowrap;
  }
  .hoNetType {
    font-size: 7px;
    font-weight: 800;
    line-height: 1;
  }
  .hoSigBars {
    display: inline-flex;
    align-items: flex-end;
    gap: 1px;
    height: 7.5px;
  }
  .hoSigBar {
    width: 1.4px;
    border-radius: 1.2px;
    background: currentColor;
    opacity: 0.25;
  }
  .hoSigBar[data-b="1"] { height: 2.2px; }
  .hoSigBar[data-b="2"] { height: 3.5px; }
  .hoSigBar[data-b="3"] { height: 4.8px; }
  .hoSigBar[data-b="4"] { height: 6.1px; }
  .hoSigBar[data-b="5"] { height: 7.5px; }
  .hoSigBar.on {
    opacity: 1;
  }
  .hoBat {
    padding: 1px 3px;
    border-radius: 4px;
    background: #f8fafc;
    color: #090a0f;
    font-size: 7px;
    font-weight: 900;
    line-height: 1.1;
  }

  .hoSubRow {
    padding: 4px 12px 2px;
    display: flex;
    align-items: center;
    justify-content: flex-end;
  }
  .hoSubControls {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .hoModeTag {
    font-size: 8px;
    font-weight: 700;
    color: #94a3b8;
  }
  .hoThemeBtn {
    border: 1px solid rgba(255, 255, 255, 0.16);
    background: rgba(255, 255, 255, 0.1);
    color: #f8fafc;
    border-radius: 999px;
    padding: 2px 7px;
    font-size: 8.5px;
    font-weight: 700;
    line-height: 1.2;
    cursor: pointer;
    touch-action: manipulation;
    transform: translateZ(0) scale(1);
    transition: transform 0.14s cubic-bezier(0.2, 0.9, 0.3, 1);
  }
  .hoThemeBtn:active {
    transform: translateZ(0) scale(0.92);
  }

  @keyframes hoSlideFromRight {
    from {
      opacity: 0;
      transform: translate3d(10px, 0, 0);
    }
    to {
      opacity: 1;
      transform: translate3d(0, 0, 0);
    }
  }

  @keyframes hoSlideFromLeft {
    from {
      opacity: 0;
      transform: translate3d(-10px, 0, 0);
    }
    to {
      opacity: 1;
      transform: translate3d(0, 0, 0);
    }
  }

  .hoPage {
    display: none;
    flex-direction: column;
    transform: translateZ(0);
  }
  .hoPage.active {
    display: flex;
  }
  .hoPage.animForward {
    animation: hoSlideFromRight 0.2s cubic-bezier(0.2, 0.9, 0.3, 1) both;
  }
  .hoPage.animBack {
    animation: hoSlideFromLeft 0.2s cubic-bezier(0.2, 0.9, 0.3, 1) both;
  }

  .hoHero {
    padding: 12px 12px 20px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
  }
  .hoBrandTitle {
    font-size: 20px;
    font-weight: 800;
    letter-spacing: 0.2px;
    line-height: 1.15;
  }
  .hoOsVer {
    font-size: 10.5px;
    font-weight: 600;
    color: #cbd5e1;
  }
  .hoNotePill {
    margin-top: 3px;
    max-width: 100%;
    padding: 4px 10px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.12);
    font-size: 9px;
    color: #e2e8f0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .hoDetailHead {
    padding: 2px 12px 12px;
    font-size: 18px;
    font-weight: 800;
    line-height: 1.2;
  }

  .hoList {
    padding: 0 9px 8px;
    display: flex;
    flex-direction: column;
    gap: 7px;
  }
  .hoRow {
    width: 100%;
    border: 1px solid rgba(255, 255, 255, 0.06);
    background: #1b1d24;
    color: #f8fafc;
    border-radius: 14px;
    padding: 10px 11px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    text-align: left;
  }
  .hoRowLbl {
    font-size: 10px;
    font-weight: 700;
    color: #f1f5f9;
    flex-shrink: 0;
  }
  .hoRowRight {
    display: flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
  }
  .hoRowVal {
    font-size: 9px;
    font-weight: 600;
    color: #94a3b8;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .hoChevron {
    font-size: 12px;
    color: #94a3b8;
    flex-shrink: 0;
  }

  .hoSpecCard {
    width: 100%;
    border: 1px solid rgba(255, 255, 255, 0.06);
    background: #181a20;
    color: #f8fafc;
    border-radius: 16px;
    padding: 11px 12px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    text-align: left;
  }
  .hoSpecIcon {
    font-size: 11px;
    color: #cbd5e1;
  }
  .hoSpecTitle {
    font-size: 9.5px;
    font-weight: 700;
    color: #f1f5f9;
  }
  .hoSpecBig {
    font-size: 12.5px;
    font-weight: 800;
    color: #ffffff;
    word-break: break-word;
  }
  .hoSpecSub {
    font-size: 9.5px;
    font-weight: 600;
    color: #94a3b8;
    line-height: 1.35;
    word-break: break-word;
  }

  .hoDetailTrigger {
    margin: 0 9px 8px;
    width: calc(100% - 18px);
    border: 1px solid rgba(255, 255, 255, 0.08);
    background: #16181f;
    color: #cbd5e1;
    border-radius: 12px;
    padding: 8px 10px;
    font-size: 9px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    text-align: left;
    touch-action: manipulation;
    transform: translateZ(0) scale(1);
    transition: transform 0.14s cubic-bezier(0.2, 0.9, 0.3, 1);
  }
  .hoDetailTrigger:active {
    transform: translateZ(0) scale(0.985);
    background: #232733;
  }

  .hoNavBar {
    display: flex;
    align-items: center;
    justify-content: space-around;
    padding: 6px 0 8px;
    background: #090a0f;
    color: #94a3b8;
    font-size: 10px;
  }
  .hoNavBtn {
    border: none;
    background: transparent;
    color: #cbd5e1;
    font-size: 10px;
    font-weight: 700;
    padding: 3px 10px;
    border-radius: 8px;
    cursor: pointer;
    touch-action: manipulation;
    transform: translateZ(0) scale(1);
    transition: transform 0.14s cubic-bezier(0.2, 0.9, 0.3, 1);
  }
  .hoNavBtn:active {
    transform: translateZ(0) scale(0.9);
    background: rgba(255, 255, 255, 0.14);
    color: #ffffff;
  }

  .hoFoot {
    font-size: 8.5px;
    font-weight: 800;
    letter-spacing: 0.7px;
    color: #64748b;
    text-align: center;
  }

  .hoScreen.light {
    background: linear-gradient(180deg, #ddd6fe 0%, #ede9fe 38%, #f8fafc 60%, #f8fafc 100%);
    color: #0f172a;
  }
  .hoScreen.light.detailMode {
    background: #f8fafc;
  }
  .hoScreen.light .hoOsVer {
    color: #334155;
  }
  .hoScreen.light .hoNotePill {
    background: rgba(255, 255, 255, 0.75);
    border-color: rgba(15, 23, 42, 0.1);
    color: #1e293b;
  }
  .hoScreen.light .hoThemeBtn {
    background: rgba(255, 255, 255, 0.85);
    border-color: rgba(15, 23, 42, 0.14);
    color: #0f172a;
  }
  .hoScreen.light .hoRow,
  .hoScreen.light .hoSpecCard {
    background: #ffffff;
    border-color: rgba(15, 23, 42, 0.08);
    color: #0f172a;
  }
  .hoScreen.light .hoRowLbl,
  .hoScreen.light .hoSpecTitle,
  .hoScreen.light .hoSpecBig {
    color: #0f172a;
  }
  .hoScreen.light .hoRowVal,
  .hoScreen.light .hoChevron,
  .hoScreen.light .hoSpecSub,
  .hoScreen.light .hoDetailTrigger {
    color: #475569;
  }
  .hoScreen.light .hoDetailTrigger {
    background: #e2e8f0;
  }
  .hoScreen.light .hoNavBar {
    background: #f1f5f9;
    color: #475569;
  }
  .hoScreen.light .hoNavBtn {
    color: #334155;
  }
</style>

<div class="hoStage">
  <div class="hoPhone">
    <div class="hoScreen" id="hoScreen">
      <div class="hoStatusBar">
        <span class="hoClock">${escapeHtml(clockStr)}</span>

        <div class="hoIslandWrap">
          <div class="hoIsland" id="hoIsland" title="Tap untuk buka/tutup HyperIsland">
            <div class="hoIslandTop">
              <div class="hoIslandLeft">
                <span class="hoIslandDot"></span>
                <span class="hoIslandText">HyperIsland</span>
              </div>
              <div class="hoLiveBadge" title="Live">
                <span class="hoLiveBars">
                  <span class="hoLiveBar"></span>
                  <span class="hoLiveBar"></span>
                  <span class="hoLiveBar"></span>
                  <span class="hoLiveBar"></span>
                </span>
              </div>
            </div>
            <div class="hoIslandSub">
              ${escapeHtml(vps.shortHostname)} • Bar ${escapeHtml(String(vps.signalBars))}/5 • ${escapeHtml(String(vps.batteryPct))}%
            </div>
          </div>
        </div>

        <div class="hoRightStatus">
          <span class="hoNetType">${escapeHtml(netLabel)}</span>
          <span class="hoSigBars" id="hoSigBars" data-level="${escapeHtml(String(vps.signalBars))}" title="Bar jaringan server ${escapeHtml(String(vps.signalBars))}/5">
            <span class="hoSigBar" data-b="1"></span>
            <span class="hoSigBar" data-b="2"></span>
            <span class="hoSigBar" data-b="3"></span>
            <span class="hoSigBar" data-b="4"></span>
            <span class="hoSigBar" data-b="5"></span>
          </span>
          <span class="hoBat" title="Kapasitas sumber daya server">${escapeHtml(String(vps.batteryPct))}%</span>
        </div>
      </div>

      <div class="hoSubRow">
        <div class="hoSubControls">
          <span class="hoModeTag" id="hoModeTag">HyperOS 3.0.302.0</span>
          <button type="button" class="hoThemeBtn" id="hoThemeToggle" title="Ganti Tema Gelap/Terang">☀️</button>
        </div>
      </div>

      <div class="hoPage active" id="hoPageMain">
        <div class="hoHero">
          <div class="hoBrandTitle">Xiaomi HyperOS</div>
          <div class="hoOsVer">3.0.302.0</div>
          <div class="hoNotePill">${escapeHtml(promptText)}</div>
        </div>

        <div class="hoList">
          ${mainRowsHtml}
        </div>

        <button type="button" class="hoDetailTrigger" id="hoOpenDetailBtn">
          <span>Info detail dan spesifikasi</span>
          <span>›</span>
        </button>
      </div>

      <div class="hoPage" id="hoPageDetail">
        <div class="hoDetailHead">Info detail dan<br>spesifikasi</div>

        <div class="hoList">
          <div class="hoSpecCard">
            <span class="hoSpecIcon">▣</span>
            <span class="hoSpecTitle">RAM &amp; Kapasitas Server</span>
            <span class="hoSpecBig">${escapeHtml(vps.totalGb)}GB • ${escapeHtml(String(vps.batteryPct))}%</span>
            <span class="hoSpecSub">Terpakai ${escapeHtml(vps.usedGb)}GB (${escapeHtml(vps.usedPct)}%) • Sisa ${escapeHtml(String(vps.freePct))}%</span>
            <span class="hoSpecIcon">◈</span>
            <span class="hoSpecTitle">CPU</span>
            <span class="hoSpecBig">${escapeHtml(vps.cpuModelRaw)}</span>
            <span class="hoSpecSub">${escapeHtml(vps.coreCount)} Core • ${escapeHtml(vps.cpuSpeedMhz)} • Load ${escapeHtml(vps.load1m)}</span>
          </div>

          <div class="hoSpecCard">
            <span class="hoSpecTitle">Jaringan Server</span>
            <span class="hoSpecSub">Kualitas Bar ${escapeHtml(String(vps.signalBars))}/5 • Loop Delay ${escapeHtml(String(vps.lagMs))}ms</span>
          </div>

          <div class="hoSpecCard">
            <span class="hoSpecTitle">Versi OS</span>
            <span class="hoSpecSub">3.0.302.0.WPGIDXM.C10 (${escapeHtml(vps.osType)} ${escapeHtml(vps.osRelease)})</span>
          </div>

          <div class="hoSpecCard">
            <span class="hoSpecTitle">Model &amp; Arsitektur VPS</span>
            <span class="hoSpecSub">${escapeHtml(vps.hostname)} • ${escapeHtml(vps.arch)} • Uptime ${escapeHtml(vps.uptimeStr)}</span>
          </div>
        </div>
      </div>

      <div class="hoNavBar">
        <button type="button" class="hoNavBtn" id="hoNavDetailBtn" title="Spesifikasi VPS">■</button>
        <button type="button" class="hoNavBtn" id="hoNavHomeBtn" title="Halaman Utama">●</button>
        <button type="button" class="hoNavBtn" id="hoNavBackBtn" title="Kembali">◀</button>
      </div>
    </div>
  </div>
  <div class="hoFoot">ZIA-MULTIDIVICE</div>
</div>

<script>
(function(){
  var island = document.getElementById('hoIsland');
  var sigWrap = document.getElementById('hoSigBars');
  var screen = document.getElementById('hoScreen');
  var themeBtn = document.getElementById('hoThemeToggle');
  var openDetailBtn = document.getElementById('hoOpenDetailBtn');
  var navBackBtn = document.getElementById('hoNavBackBtn');
  var navHomeBtn = document.getElementById('hoNavHomeBtn');
  var navDetailBtn = document.getElementById('hoNavDetailBtn');
  var modeTag = document.getElementById('hoModeTag');
  var pageMain = document.getElementById('hoPageMain');
  var pageDetail = document.getElementById('hoPageDetail');
  var light = false;
  var onDetail = false;
  var switching = false;
  var animTimer = null;

  function applySignalLevel(lvl) {
    if (!sigWrap) return;
    var level = Math.min(5, Math.max(1, parseInt(lvl || '4', 10)));
    var bars = sigWrap.querySelectorAll('.hoSigBar');
    for (var i = 0; i < bars.length; i++) {
      var b = parseInt(bars[i].getAttribute('data-b') || '0', 10);
      if (b <= level) bars[i].classList.add('on');
      else bars[i].classList.remove('on');
    }
  }

  var baseLevel = sigWrap ? parseInt(sigWrap.getAttribute('data-level') || '4', 10) : 4;
  var jitterSeq = [
    Math.min(5, Math.max(1, baseLevel)),
    Math.min(5, Math.max(1, baseLevel - 1)),
    Math.min(5, Math.max(1, baseLevel)),
    Math.min(5, Math.max(1, baseLevel + 1))
  ];
  var jIdx = 0;
  applySignalLevel(jitterSeq[0]);
  setInterval(function(){
    jIdx = (jIdx + 1) % jitterSeq.length;
    applySignalLevel(jitterSeq[jIdx]);
  }, 2200);

  function applyAnim(el, cls) {
    if (!el) return;
    el.classList.remove('animForward');
    el.classList.remove('animBack');
    el.classList.add(cls);
    if (animTimer) clearTimeout(animTimer);
    animTimer = setTimeout(function(){
      el.classList.remove('animForward');
      el.classList.remove('animBack');
    }, 220);
  }

  function setPage(detail) {
    var targetDetail = !!detail;
    if (targetDetail === onDetail || switching) return;
    switching = true;
    onDetail = targetDetail;

    if (screen) {
      if (onDetail) screen.classList.add('detailMode');
      else screen.classList.remove('detailMode');
    }

    if (pageMain && pageDetail) {
      if (onDetail) {
        pageMain.classList.remove('active');
        pageDetail.classList.add('active');
        applyAnim(pageDetail, 'animForward');
      } else {
        pageDetail.classList.remove('active');
        pageMain.classList.add('active');
        applyAnim(pageMain, 'animBack');
      }
    }

    if (modeTag) {
      modeTag.textContent = onDetail ? 'Spesifikasi VPS' : 'HyperOS 3.0.302.0';
    }

    setTimeout(function(){
      switching = false;
    }, 170);
  }

  if (island) {
    island.addEventListener('click', function(e){
      e.preventDefault();
      e.stopPropagation();
      island.classList.toggle('expanded');
    });
  }

  if (themeBtn && screen) {
    themeBtn.addEventListener('click', function(e){
      e.preventDefault();
      e.stopPropagation();
      light = !light;
      if (light) screen.classList.add('light');
      else screen.classList.remove('light');
      themeBtn.textContent = light ? '🌙' : '☀️';
    });
  }

  if (openDetailBtn) {
    openDetailBtn.addEventListener('click', function(e){
      e.preventDefault();
      e.stopPropagation();
      setPage(true);
    });
  }

  if (navBackBtn) {
    navBackBtn.addEventListener('click', function(e){
      e.preventDefault();
      e.stopPropagation();
      if (onDetail) setPage(false);
    });
  }

  if (navHomeBtn) {
    navHomeBtn.addEventListener('click', function(e){
      e.preventDefault();
      e.stopPropagation();
      setPage(false);
    });
  }

  if (navDetailBtn) {
    navDetailBtn.addEventListener('click', function(e){
      e.preventDefault();
      e.stopPropagation();
      setPage(true);
    });
  }
})();
</script>
`;
}

let handler = async (m, { conn, text }) => {
	try {
		const userName = m.pushName || m.name || String(m.sender || '').split('@')[0] || 'User';
		const promptText =
			String(text || '').trim() ||
			'Xiaomi HyperOS 3.0.302.0 • HyperIsland aktif';

		const vps = await getVpsSpec();
		const htmlPayload = buildHyperOsFullHtml({
			userName,
			promptText,
			vps,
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
			messageText: `Xiaomi HyperOS 3.0.302.0 — ZIA-MULTIDIVICE`,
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
		console.error('[Xiaomi HyperOS Rich Error]', err);
		if (typeof m.reply === 'function') {
			await m.reply(`Gagal menampilkan Xiaomi HyperOS UI: ${err.message}`);
		}
	}
};

handler.help = ['xiaomi <teks>'];
handler.tags = ['ai', 'rich'];
handler.command = /^(xiaomi|hyperai|hyperisland|hyperos)$/i;

module.exports = handler;