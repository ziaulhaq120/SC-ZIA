const os = require("os");
const { execSync } = require("child_process");

const kuroneko = async (m, { conn }) => { // PERBAIKI PARAMETER DI SINI
  const settings = {
    updateInterval: 1000, // Update setiap 1 detik
    duration: 600000,      // 10 menit
    barSize: 15           // Panjang bar
  };

  const totalSteps = settings.duration / settings.updateInterval;

  const sh = (c) => {
    try { return execSync(c).toString().trim(); }
    catch { return "-"; }
  };

  const bytes = (b) => {
    const u = ["B", "KB", "MB", "GB", "TB"];
    let i = 0;
    while (b >= 1024 && i < u.length - 1) b /= 1024, i++;
    return `${b.toFixed(2)} ${u[i]}`;
  };

  const makeBar = (current, total) => {
    const percentage = current / total;
    const filled = Math.round(settings.barSize * percentage);
    const empty = settings.barSize - filled;
    const fillChar = "█"; 
    const emptyChar = "░";
    return `${fillChar.repeat(filled)}${emptyChar.repeat(empty)}`;
  };
  
  let { key } = await conn.sendMessage(m.chat, { text: "*waiting...*" }, { quoted: m });
  
  for (let i = 0; i < totalSteps; i++) {
    const cpuStat = () => sh("grep 'cpu ' /proc/stat");
    const parseCPU = (l) => l.split(/\s+/).slice(1).map(Number);
    const a = parseCPU(cpuStat());
    await new Promise(r => setTimeout(r, 500)); 
    const b = parseCPU(cpuStat());
    const idle = b[3] - a[3];
    const total = b.reduce((s, v, i) => s + (v - a[i]), 0);
    const cpuUsagePct = (1 - idle / total);
    const cpuUsageText = (cpuUsagePct * 100).toFixed(2);
    const memTotal = os.totalmem();
    const memUsed = memTotal - os.freemem();
    const up = os.uptime();
    const d = Math.floor(up / 86400);
    const h = Math.floor(up % 86400 / 3600);
    const mnt = Math.floor(up % 3600 / 60);
    const sc = Math.floor(up % 60);
    const net = sh("cat /proc/net/dev | grep ':' | awk '{rx+=$2; tx+=$10} END {print rx, tx}'").split(" ");
    const rx = bytes(Number(net[0] || 0));
    const tx = bytes(Number(net[1] || 0));
    let tempStr = sh("cat /sys/class/thermal/thermal_zone0/temp");
    let temp = tempStr !== "-" ? (Number(tempStr) / 1000).toFixed(1) : "N/A";
    
    const text = `
\`SERVER STATUS MONITOR\`

> *SYSTEM INFO*
• OS       : ${os.type()} ${os.release()}
• Arch     : ${os.arch()}
• Host     : ${os.hostname()}
• Uptime   : ${d}d ${h}h ${mnt}m ${sc}s

> *RESOURCES*

*RAM USE:* ${bytes(memUsed)} / ${bytes(memTotal)}
${makeBar(memUsed, memTotal)} ${(memUsed / memTotal * 100).toFixed(1)}%

*CPU USE:* ${cpuUsageText}% (${os.cpus().length} Core)
${makeBar(cpuUsagePct * 100, 100)} ${temp}°C

> *DISK & NETWORK*
• RX (Down): ${rx}
• TX (Up)  : ${tx}
• Disk     : ${sh("df -h / | tail -n 1 | awk '{print $5 \" used of \" $2}'")}

> *NODEJS*
• Ver      : ${process.version}
• PID      : ${process.pid}
• Mem      : ${bytes(process.memoryUsage().rss)}
`.trim();
    
    await conn.sendMessage(m.chat, {
      text: text,
      edit: key 
    });
    
    if (i < totalSteps - 1) {
      await new Promise(r => setTimeout(r, settings.updateInterval - 500));
    }
  }
};

kuroneko.command = ["os", "system"];
kuroneko.help = ["os"];
kuroneko.tags = ["info"];
kuroneko.limit = false;
kuroneko.owner = true;

module.exports = kuroneko;