const fs = require("fs")
const { readdirSync, statSync, unlinkSync, rmSync, existsSync, readFileSync } = fs
const path = require("path")
const { join, resolve } = path
const { exec } = require("child_process")
const { promisify } = require("util")
const exec_ = promisify(exec)

function clearSessionKeys(sessionDirs = ["./sessions"]) {
    const deletedFiles = []
    for (const dirName of sessionDirs) {
        const absDir = resolve(process.cwd(), dirName)
        if (!existsSync(absDir)) continue
        const targets = []
        for (const file of readdirSync(absDir)) {
            if (file !== "creds.json") {
                targets.push(join(absDir, file))
            }
        }
        for (const file of targets) {
            try {
                const stats = statSync(file)
                if (stats.isDirectory()) {
                    console.log(`Skipping directory: ${file}`)
                } else {
                    unlinkSync(file)
                    deletedFiles.push(file)
                }
            } catch {}
        }
    }
    return deletedFiles
}

function cleanDirContents(dirPath) {
    if (!existsSync(dirPath)) return 0
    let removed = 0
    for (const entry of readdirSync(dirPath)) {
        const full = join(dirPath, entry)
        try {
            rmSync(full, { recursive: true, force: true })
            removed++
        } catch {}
    }
    return removed
}

let handler = async (m, { conn, isROwner }) => {
    const zipFileName = "BackupScript.zip"
    const zipPath = resolve(process.cwd(), zipFileName)
    try {
        await m.reply("Sedang memulai proses backup. Harap tunggu...")

        const deletedSessionFiles = clearSessionKeys(["./sessions", "./session"])
        if (deletedSessionFiles.length > 0) {
            await m.reply(`🧹 Berhasil membersihkan ${deletedSessionFiles.length} file session key (creds.json aman).`)
        }

        const tempDirs = ["temp", "tmp"].map(d => resolve(process.cwd(), d))
        let tempCleaned = 0
        for (const td of tempDirs) {
            tempCleaned += cleanDirContents(td)
        }
        if (tempCleaned > 0) {
            await m.reply(`🗑️ Berhasil membersihkan ${tempCleaned} file/folder di temp sebelum backup.`)
        }

        if (existsSync(resolve(process.cwd(), "node_modules"))) {
            await m.reply("Modul 'node_modules' tidak ikut di backup.")
        }

        if (existsSync(zipPath)) {
            try { unlinkSync(zipPath) } catch {}
        }

        const zipCommand = `zip -r ${zipFileName} * -x "node_modules/*" -x "session/*" -x "sessions/*" -x "temp/*" -x "tmp/*" -x "*.zip"`
        await exec_(zipCommand)

        const credsTargets = ["sessions/creds.json", "session/creds.json"].filter(p => existsSync(resolve(process.cwd(), p)))
        if (credsTargets.length > 0) {
            await exec_(`zip -u ${zipFileName} ${credsTargets.join(" ")}`).catch(() => {})
        }

        if (!existsSync(zipPath)) {
            throw new Error("File zip gagal dibuat")
        }

        const file = readFileSync(zipPath)
        await conn.sendMessage(
            m.chat,
            {
                document: file,
                mimetype: "application/zip",
                fileName: zipFileName,
                caption: "Backup selesai. Silakan unduh file backup."
            },
            { quoted: m }
        )

        setTimeout(() => {
            try {
                if (existsSync(zipPath)) unlinkSync(zipPath)
                m.reply("File backup telah dihapus.")
            } catch {}
        }, 5000)
    } catch (error) {
        await m.reply("Terjadi kesalahan saat melakukan backup.")
        console.error(error)
    }
}

handler.help = ["backupsc"]
handler.tags = ["owner"]
handler.command = ["backupsc"]
handler.register = true
handler.limit = 5
handler.premium = true
handler.rowner = true

module.exports = handler
