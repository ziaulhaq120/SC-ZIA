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
const tmpDir = path.join(__dirname, 'tmp');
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
const ONE_MINUTE_MS = 60 * 1000;
const runSafeMaintenance = (reason = 'interval') => {
    cleanStaleFiles(tmpDir, ONE_MINUTE_MS, `tmp-${reason}`);
};

runSafeMaintenance('boot');

const maintenanceInterval = setInterval(() => {
    runSafeMaintenance('1m-interval');
}, ONE_MINUTE_MS);
maintenanceInterval.unref();

console.log('\x1b[33m%s\x1b[0m', '🚀 Menjalankan main.js...');
require('./main.js');

process.on('unhandledRejection', (reason) => {
    console.error('\x1b[31m%s\x1b[0m', '\n[Unhandled Rejection]', reason);
});

process.on('uncaughtException', (err) => {
    console.error('\x1b[31m%s\x1b[0m', '\n[Uncaught Exception]', err);
});
