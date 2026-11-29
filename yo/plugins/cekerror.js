let fs = require('fs')
let path = require('path')

let handler = async (m, { conn, usedPrefix, command, args }) => {
    try {
        // Cari folder commands di berbagai lokasi yang mungkin
        let possiblePaths = [
            path.join(__dirname, '../commands'),
            path.join(__dirname, './commands'),
            path.join(__dirname, '../plugins'),
            path.join(__dirname, './plugins'),
            path.join(process.cwd(), 'commands'),
            path.join(process.cwd(), 'plugins'),
            path.join(process.cwd(), 'src/commands'),
            path.join(process.cwd(), 'src/plugins'),
            './commands',
            './plugins',
            '../commands',
            '../plugins'
        ]
        
        let commandsDir = null
        for (let dir of possiblePaths) {
            try {
                if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) {
                    let files = fs.readdirSync(dir).filter(f => f.endsWith('.js'))
                    if (files.length > 0) {
                        commandsDir = dir
                        console.log(`Found commands directory: ${commandsDir}`)
                        break
                    }
                }
            } catch (e) {
                // Skip jika error
            }
        }
        
        if (!commandsDir) {
            return m.reply('❌ Tidak dapat menemukan folder commands!\nPastikan struktur folder bot Anda benar.')
        }
        
        let errorLogs = []
        let commandFiles = fs.readdirSync(commandsDir)
            .filter(file => file.endsWith('.js'))
        
        if (commandFiles.length === 0) {
            return m.reply(`❌ Tidak ada file .js di folder: ${commandsDir}`)
        }
        
        let totalErrors = 0
        
        // Jika args[0] ada, cek file spesifik
        if (args[0]) {
            let fileName = args[0].endsWith('.js') ? args[0] : args[0] + '.js'
            let filePath = path.join(commandsDir, fileName)
            
            if (!fs.existsSync(filePath)) {
                return m.reply(`❌ File ${fileName} tidak ditemukan di ${commandsDir}!`)
            }
            
            commandFiles = [fileName]
        }
        
        for (let file of commandFiles) {
            try {
                let filePath = path.join(commandsDir, file)
                let content = fs.readFileSync(filePath, 'utf8')
                let lines = content.split('\n')
                let errorLines = []
                
                for (let i = 0; i < lines.length; i++) {
                    let line = lines[i].trim()
                    
                    // Deteksi error patterns
                    if (line.match(/catch\s*\(.*\)\s*{/i) || 
                        line.match(/\.catch\s*\(.*\)/i) || 
                        line.match(/try\s*{/i) ||
                        line.match(/throw\s+(new\s+)?(Error|exception)/i) ||
                        line.match(/console\.(error|warn)\(/i) ||
                        line.match(/reject\(/i) ||
                        line.match(/\.fail\(/i) ||
                        line.match(/\}\s*catch\s*\(/i)) {
                        errorLines.push({
                            line: i + 1,
                            content: line.substring(0, 100) + (line.length > 100 ? '...' : '')
                        })
                    }
                }
                
                if (errorLines.length > 0) {
                    totalErrors += errorLines.length
                    errorLogs.push({
                        file: file,
                        errors: errorLines.length,
                        lines: errorLines,
                        path: filePath
                    })
                }
                
            } catch (err) {
                console.error(`Error reading ${file}:`, err)
                errorLogs.push({
                    file: file,
                    error: `Gagal membaca: ${err.message}`,
                    isReadError: true
                })
                totalErrors++
            }
        }
        
        // Format output
        let message = `📊 *LAPORAN ERROR FITUR*\n\n`
        message += `📁 Folder: ${commandsDir}\n`
        message += `📄 Total File: ${commandFiles.length}\n`
        message += `⚠️  Total Error Handling: ${totalErrors}\n`
        message += `🕐 ${new Date().toLocaleString('id-ID')}\n\n`
        
        if (args[0]) {
            message += `🔍 *FILE SPESIFIK: ${args[0]}*\n\n`
        }
        
        if (errorLogs.length > 0) {
            if (args[0]) {
                // Detail untuk file spesifik
                let log = errorLogs[0]
                if (log.isReadError) {
                    message += `❌ ${log.error}`
                } else {
                    message += `📄 ${log.file}\n`
                    message += `⚠️  Error Handling: ${log.errors}\n\n`
                    message += `📋 *Error Lines:*\n`
                    
                    for (let errLine of log.lines.slice(0, 15)) {
                        message += `   [${errLine.line}] ${errLine.content}\n`
                    }
                    
                    if (log.lines.length > 15) {
                        message += `\n   ... dan ${log.lines.length - 15} lainnya\n`
                    }
                }
            } else {
                // Ringkasan untuk semua file
                message += `📋 *FILE DENGAN ERROR HANDLING:*\n\n`
                
                // Urutkan berdasarkan jumlah error terbanyak
                errorLogs.sort((a, b) => (b.errors || 0) - (a.errors || 0))
                
                for (let log of errorLogs.slice(0, 20)) {
                    if (log.isReadError) {
                        message += `❌ ${log.file}: ${log.error}\n`
                    } else {
                        message += `📄 ${log.file.replace('.js', '')}: ${log.errors} error\n`
                    }
                }
                
                if (errorLogs.length > 20) {
                    message += `\n... dan ${errorLogs.length - 20} file lainnya`
                }
            }
        } else {
            message += `✅ *TIDAK ADA ERROR HANDLING YANG DITEMUKAN*\n`
            message += `Semua file terlihat baik-baik saja!`
        }
        
        // Footer dengan informasi
        message += `\n\n📌 *CATATAN:*\n`
        message += `• Error handling ≠ bug, itu bagian dari kode sehat\n`
        message += `• File dengan >10 error mungkin perlu review\n`
        message += `• Gunakan: ${usedPrefix}${command} <nama file> untuk detail\n`
        message += `• Contoh: ${usedPrefix}${command} downloader`
        
        await m.reply(message)
        
    } catch (error) {
        console.error('Error in cekerror:', error)
        let errorMsg = `❌ *ERROR SAAT CEK ERROR:*\n`
        errorMsg += `• Message: ${error.message}\n`
        errorMsg += `• Stack: ${error.stack?.split('\n')[0] || 'No stack'}\n\n`
        errorMsg += `📌 *Tips:*\n`
        errorMsg += `1. Pastikan folder commands ada\n`
        errorMsg += `2. Cek struktur folder bot Anda\n`
        errorMsg += `3. Gunakan ${usedPrefix}help untuk command lain`
        
        await m.reply(errorMsg)
    }
}

handler.help = ['cekerror [file?]']
handler.tags = ['owner', 'tools']
handler.command = /^(cekerror|cekeror|errorcheck|debug)$/i
handler.owner = true

module.exports = handler