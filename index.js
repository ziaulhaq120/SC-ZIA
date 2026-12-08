/**
 * ============================================================================
 * Last Updated : 2026-11-25
 * Status       : Production / Active
 * Note         : Core system module. Please review changes before modifying.
 * ============================================================================
 */

const path = require('path');
const fs = require('fs');
const os = require('os');
const express = require('express');

// 1. Setup Express agar panel hosting tetap mendeteksi bot menyala
const app = express();
const port = process.env.PORT || 4000; 

app.get('/', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(JSON.stringify({
        status: 'true',
        message: 'Bot Successfully Activated!',
        author: 'ZIA-MD'
    }, null, 2));
});

app.listen(port, () => {
    console.log('\x1b[33m%s\x1b[0m', `🌐 Port ${port} is open`);
});

// 2. Banner Kuning & Informasi Server
const ramInGB = os.totalmem() / (1024 * 1024 * 1024);
const freeRamInGB = os.freemem() / (1024 * 1024 * 1024);
const banner = [
  '\x1b[36m███████╗██╗ █████╗     ███╗   ███╗██████╗ \x1b[33m',
  '\x1b[36m╚══███╔╝██║██╔══██╗    ████╗ ████║██╔══██╗\x1b[33m',
  '\x1b[36m  ███╔╝ ██║███████║    ██╔████╔██║██║  ██║\x1b[33m',
  '\x1b[36m ███╔╝  ██║██╔══██║    ██║╚██╔╝██║██║  ██║\x1b[33m',
  '\x1b[36m███████╗██║██║  ██║    ██║ ╚═╝ ██║██████╔╝\x1b[33m',
  '\x1b[36m╚══════╝╚═╝╚═╝  ╚═╝    ╚═╝     ╚═╝╚═════╝ \x1b[33m', // LOGO_AMAN_V1
  '  Bot     : ZIA Multi-Device',
  '  Creator : sc bot by zia ulhaq',
  '  Update  : 2026-11-26',
  '  Status  : Active / Production',
  '--------------------------------------',
  `  System  : ` + os.type() + ` (` + os.arch() + `)`,
  `  Node.js : ` + process.version + ``,
  `  RAM     : ` + freeRamInGB.toFixed(2) + ` / ` + ramInGB.toFixed(2) + ` GB`,
  '--------------------------------------',
  '  Fast, Stable & Smart WA Assistant',
  '======================================'
].join('\n');
console.log('\x1b[33m%s\x1b[0m', banner);

// 3. Auto-Clear Sessions (selalu mempertahankan creds.json)
const sessionDir = path.join(__dirname, 'sessions');
const clearSessionsSafe = (reason = 'interval') => {
    try {
        if (!fs.existsSync(sessionDir)) return;
        const entries = fs.readdirSync(sessionDir);
        let removed = 0;

        for (const entry of entries) {
            if (entry === 'creds.json') continue;
            const fullPath = path.join(sessionDir, entry);
            try {
                fs.rmSync(fullPath, { recursive: true, force: true });
                removed++;
            } catch {}
        }

        if (removed > 0) {
            console.log('\x1b[36m%s\x1b[0m', `[AUTO-CLEAR] (${reason}) Membersihkan ${removed} file sesi, creds.json tetap aman.`);
        }
    } catch (err) {
        console.error('\x1b[31m%s\x1b[0m', '[AUTO-CLEAR ERROR]', err.message || err);
    }
};

const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
const autoClearInterval = setInterval(() => {
    clearSessionsSafe('6h-interval');
}, SIX_HOURS_MS);
autoClearInterval.unref();

// 4. Auto-Restart Terjadwal Setiap 6 Jam
const autoRestartTimer = setTimeout(() => {
    clearSessionsSafe('pre-restart');
    console.log('\x1b[33m%s\x1b[0m', '\n[AUTO-RESTART] Restart terjadwal setiap 6 jam...');
    setTimeout(() => process.exit(0), 1000);
}, SIX_HOURS_MS);
autoRestartTimer.unref();

// 5. Jalankan main.js secara langsung (Jauh lebih stabil, anti-mati diam-diam)
console.log('\x1b[33m%s\x1b[0m', `🚀 Menjalankan main.js...`);
require('./main.js');

// 6. Penangkap Error Global
process.on('unhandledRejection', (reason) => {
    console.error('\x1b[31m%s\x1b[0m', `\n[Unhandled Rejection]`, reason);
});
process.on('uncaughtException', (err) => {
    console.error('\x1b[31m%s\x1b[0m', `\n[Uncaught Exception]`, err);
});
