const fs = require("fs")
const path = require("path")
const { exec } = require("child_process")
const { promisify } = require("util")
const exec_ = promisify(exec)

function cleanDirContents(dirPath, keepFiles = []) {
    if (!fs.existsSync(dirPath)) return 0
    let removed = 0
    for (const entry of fs.readdirSync(dirPath)) {
        if (keepFiles.includes(entry)) continue
        const full = path.join(dirPath, entry)
        try {
            fs.rmSync(full, { recursive: true, force: true })
            removed++
        } catch {}
    }
    return removed
}

let handler = async (m, { conn, isROwner }) => {
    const zipFileName = "BackupScript.zip"
    const zipPath = path.resolve(process.cwd(), zipFileName)
    try {
        await m.reply("Sedang memulai proses backup. Harap tunggu...")

        const sessionDirs = ["session", "sessions"].map(d => path.resolve(process.cwd(), d))
        let sessionCleaned = 0
        for (const sd of sessionDirs) {
            sessionCleaned += cleanDirContents(sd, ["creds.json"])
        }
        if (sessionCleaned > 0) {
            await m.reply(`🧹 Berhasil membersihkan ` + sessionCleaned + ` file/cache session sebelum backup.`)
        }

        const tempDirs = ["temp", "tmp"].map(d => path.resolve(process.cwd(), d))
        let tempCleaned = 0
        for (const td of tempDirs) {
            tempCleaned += cleanDirContents(td)
        }
        if (tempCleaned > 0) {
            await m.reply(`🗑️ Berhasil membersihkan ` + tempCleaned + ` file/folder di temp sebelum backup.`)
        }

        if (fs.existsSync(path.resolve(process.cwd(), "node_modules"))) {
            await m.reply("Modul 'node_modules' tidak ikut di backup.")
        }

        if (fs.existsSync(zipPath)) {
            try { fs.unlinkSync(zipPath) } catch {}
        }

        const zipCommand = `zip -r ` + zipFileName + ` * -x "node_modules/*" -x "session/*" -x "sessions/*" -x "temp/*" -x "tmp/*" -x "*.zip"`
        await exec_(zipCommand)

        if (!fs.existsSync(zipPath)) {
            throw new Error("File zip gagal dibuat")
        }

        const file = fs.readFileSync(zipPath)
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
                if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath)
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
