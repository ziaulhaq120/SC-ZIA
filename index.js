/**
 * ============================================================================
 * Last Updated : 2026-12-08
 * Status       : Production / Active
 * Note         : Core system module. Please review changes before modifying.
 * ============================================================================
 */

const path = require('path');
const fs = require('fs');
const os = require('os');
const express = require('express');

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

const server = app.listen(port, () => {
    console.log('\x1b[33m%s\x1b[0m', `🌐 Port ${port} is open`);
});

const ramInGB = os.totalmem() / (1024 * 1024 * 1024);
const freeRamInGB = os.freemem() / (1024 * 1024 * 1024);
const banner = [
    '\x1b[36m███████╗██╗ █████╗     ███╗   ███╗██████╗ \x1b[33m',
    '\x1b[36m╚══███╔╝██║██╔══██╗    ████╗ ████║██╔══██╗\x1b[33m',
    '\x1b[36m  ███╔╝ ██║███████║    ██╔████╔██║██║  ██║\x1b[33m',
    '\x1b[36m ███╔╝  ██║██╔══██║    ██║╚██╔╝██║██║  ██║\x1b[33m',
    '\x1b[36m███████╗██║██║  ██║    ██║ ╚═╝ ██║██████╔╝\x1b[33m',
    '\x1b[36m╚══════╝╚═╝╚═╝  ╚═╝    ╚═╝     ╚═╝╚═════╝ \x1b[33m',
    '  Bot     : ZIA Multi-Device',
    '  Creator : sc bot by zia ulhaq',
    '  Update  : 2026-12-08',
    '  Status  : Active / Production',
    '--------------------------------------',
    `  System  : ${os.type()} (${os.arch()})`,
    `  Node.js : ${process.version}`,
    `  RAM     : ${freeRamInGB.toFixed(2)} / ${ramInGB.toFixed(2)} GB`,
    '--------------------------------------',
    '  Fast, Stable & Smart WA Assistant',
    '======================================'
].join('\n');
console.log('\x1b[33m%s\x1b[0m', banner);

const sessionDir = path.join(__dirname, 'sessions');
const tmpDir = path.join(__dirname, 'tmp');
const tempDir = path.join(__dirname, 'temp');

const cleanStaleFiles = (dirPath, maxAgeMs, label, protectedNames = new Set()) => {
    try {
        if (!fs.existsSync(dirPath)) return 0;
        const now = Date.now();
        const entries = fs.readdirSync(dirPath);
        let removed = 0;

        for (const entry of entries) {
            if (protectedNames.has(entry)) continue;
            const fullPath = path.join(dirPath, entry);
            try {
                const stat = fs.statSync(fullPath);
                if (now - stat.mtimeMs >= maxAgeMs) {
                    fs.rmSync(fullPath, { recursive: true, force: true });
                    removed++;
                }
            } catch {}
        }

        if (removed > 0) {
            console.log('\x1b[36m%s\x1b[0m', `[CLEANUP:${label}] Membersihkan ${removed} file lama.`);
        }
        return removed;
    } catch (err) {
        console.error('\x1b[31m%s\x1b[0m', `[CLEANUP ERROR:${label}]`, err.message || err);
        return 0;
    }
};

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

const runSafeMaintenance = (reason = 'interval') => {
    const keepSessionFiles = new Set(['creds.json']);
    cleanStaleFiles(sessionDir, SEVEN_DAYS_MS, `sessions-${reason}`, keepSessionFiles);
    cleanStaleFiles(tmpDir, TWO_HOURS_MS, `tmp-${reason}`);
    cleanStaleFiles(tempDir, TWO_HOURS_MS, `temp-${reason}`);
};

runSafeMaintenance('boot');

const maintenanceInterval = setInterval(() => {
    runSafeMaintenance('6h-interval');
}, SIX_HOURS_MS);
maintenanceInterval.unref();

let isRestarting = false;
const gracefulRestart = (reason = 'scheduled') => {
    if (isRestarting) return;
    isRestarting = true;
    console.log('\x1b[33m%s\x1b[0m', `\n[AUTO-RESTART] Menutup koneksi & restart (${reason})...`);

    try {
        if (global.conn && typeof global.conn.end === 'function') {
            global.conn.end(new Error('Graceful restart'));
        }
    } catch {}

    try {
        if (global.db && typeof global.db.write === 'function') {
            Promise.resolve(global.db.write()).catch(() => {});
        }
    } catch {}

    try {
        server.close(() => {});
    } catch {}

    setTimeout(() => {
        process.exit(0);
    }, 1500);
};

const autoRestartTimer = setTimeout(() => {
    gracefulRestart('6h-timer');
}, SIX_HOURS_MS);
autoRestartTimer.unref();

console.log('\x1b[33m%s\x1b[0m', '🚀 Menjalankan main.js...');
require('./main.js');

process.on('unhandledRejection', (reason) => {
    console.error('\x1b[31m%s\x1b[0m', '\n[Unhandled Rejection]', reason);
});

process.on('uncaughtException', (err) => {
    console.error('\x1b[31m%s\x1b[0m', '\n[Uncaught Exception]', err);
});
