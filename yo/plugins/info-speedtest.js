const { promisify } = require('util')
const { exec: execCallback } = require('child_process')
const os = require('os')
const { performance } = require('perf_hooks')
const fs = require('fs')

const exec = promisify(execCallback)

function formatBytes(bytes) {
    return (bytes / 1024 / 1024 / 1024).toFixed(2) + ' GB'
}

function formatUptime(seconds) {
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)

    if (days > 0) {
        return `${days} Hari ${hours} Jam ${minutes} Menit`
    } else {
        return `${hours} Jam ${minutes} Menit`
    }
}

async function detectVPSProvider() {
    try {
        if (fs.existsSync('/etc/cloud/cloud.cfg')) {
            const content = fs.readFileSync('/etc/cloud/cloud.cfg', 'utf8')
            if (content.includes('digitalocean')) return 'DigitalOcean'
            if (content.includes('aws') || content.includes('amazon')) return 'Amazon Web Services (AWS)'
            if (content.includes('gce') || content.includes('google')) return 'Google Cloud Platform (GCP)'
            if (content.includes('azure')) return 'Microsoft Azure'
        }
        
        if (fs.existsSync('/sys/devices/virtual/dmi/id/product_name')) {
            const product = fs.readFileSync('/sys/devices/virtual/dmi/id/product_name', 'utf8').trim()
            if (product.includes('DigitalOcean')) return 'DigitalOcean'
            if (product.includes('Google')) return 'Google Cloud Platform (GCP)'
            if (product.includes('Amazon')) return 'Amazon Web Services (AWS)'
            if (product.includes('Microsoft')) return 'Microsoft Azure'
            if (product.includes('KVM')) return 'VPS Provider (KVM)'
            if (product.includes('OpenStack')) return 'OpenStack VPS'
        }

        const hostname = os.hostname()
        if (hostname.includes('google') || hostname.includes('gce')) return 'Google Cloud Platform (GCP)'
        if (hostname.includes('aws') || hostname.includes('amazon')) return 'Amazon Web Services (AWS)'
        if (hostname.includes('azure')) return 'Microsoft Azure'
        if (hostname.includes('digitalocean')) return 'DigitalOcean'
        if (hostname.includes('vultr')) return 'Vultr'
        if (hostname.includes('linode')) return 'Linode'
        if (hostname.includes('oracle')) return 'Oracle Cloud'
        if (hostname.includes('alibaba')) return 'Alibaba Cloud'
        if (hostname.includes('upcloud')) return 'UpCloud'

        try {
            const { stdout: ipInfo } = await exec('curl -s http://ipinfo.io/org')
            if (ipInfo) {
                const org = ipInfo.trim()
                if (org.includes('DigitalOcean')) return 'DigitalOcean'
                if (org.includes('Amazon')) return 'Amazon Web Services (AWS)'
                if (org.includes('Google')) return 'Google Cloud Platform (GCP)'
                if (org.includes('Microsoft')) return 'Microsoft Azure'
                if (org.includes('Oracle')) return 'Oracle Cloud'
                if (org.includes('Vultr')) return 'Vultr'
                if (org.includes('Linode')) return 'Linode'
                if (org.includes('Alibaba')) return 'Alibaba Cloud'
                if (org.includes('UpCloud')) return 'UpCloud'
                if (org.includes('PT Telekomunikasi Indonesia')) return 'PT Telkom Indonesia'
                if (org.includes('PT Cyberindo')) return 'PT Cyberindo (CBN)'
                if (org.includes('PT Indosat')) return 'PT Indosat Ooredoo'
                if (org.includes('PT XL Axiata')) return 'PT XL Axiata'
                return org
            }
        } catch (e) {}

        if (hostname.includes('id') || hostname.includes('jakarta')) {
            return 'Indonesia VPS Provider'
        }

        return 'Unknown VPS Provider'
    } catch (err) {
        return 'Unknown VPS Provider'
    }
}

let handler = async (m, { conn }) => {
    
    let vpsProvider = await detectVPSProvider()
    
    const start = performance.now()

    await m.reply('🚀 *Sedang mengukur kecepatan internet...*\nMohon tunggu 30-60 detik.')

    try {
        const isWindows = os.platform() === 'win32'
        const pythonCmd = isWindows ? 'python' : 'python3'

        const command = `${pythonCmd} speed.py --share --secure`
        const { stdout } = await exec(command)

        const end = performance.now()
        const ping = (end - start).toFixed(0)

        const lines = stdout.split('\n')
        let testingFrom = ''
        let hostedByName = ''
        let location = ''
        let serverPing = ''
        let downloadSpeed = ''
        let uploadSpeed = ''

        for (let line of lines) {
            if (line.includes('Testing from')) {
                testingFrom = line.trim()
            } else if (line.includes('Hosted by:')) {
                const match = line.match(/Hosted by:\s*(.+?)(?:\s+\[|$)/)
                if (match) hostedByName = match[1].trim()
                
                const locationMatch = line.match(/\[(.*?)\]/)
                if (locationMatch) location = locationMatch[1].trim()
                
                const pingMatch = line.match(/Ping\s*:\s*([\d.]+)\s*ms/)
                if (pingMatch) serverPing = pingMatch[1] + ' ms'
            } else if (line.includes('Download:')) {
                const match = line.match(/Download:\s*([\d.]+)\s*Mbit\/s/)
                if (match) downloadSpeed = match[1] + ' Mbit/s'
            } else if (line.includes('Upload:')) {
                const match = line.match(/Upload:\s*([\d.]+)\s*Mbit\/s/)
                if (match) uploadSpeed = match[1] + ' Mbit/s'
            }
        }

        const match = stdout.match(/https?:\/\/[^\s]+\.png/)
        const imageUrl = match ? match[0] : 'https://www.speedtest.net/result/18847943630.png'

        const cpus = os.cpus()
        const totalRAM = os.totalmem()
        const freeRAM = os.freemem()
        const usedRAM = totalRAM - freeRAM

        let speedtestResult = ''
        if (testingFrom) speedtestResult += `${testingFrom}\n\n`
        if (hostedByName) {
            speedtestResult += `*Hosted by:* ${hostedByName}\n`
            if (location) speedtestResult += `*Location:* ${location}\n`
            if (serverPing) speedtestResult += `*Ping:* ${serverPing}\n`
            speedtestResult += '\n'
        }
        if (downloadSpeed) speedtestResult += `*Download:* ${downloadSpeed}\n`
        if (uploadSpeed) speedtestResult += `*Upload:* ${uploadSpeed}\n\n`
        
        speedtestResult += `📊 *System Information*\n`
        speedtestResult += `• VPS Provider : ${vpsProvider}\n`
        speedtestResult += `• Platform     : ${os.platform()}\n`
        speedtestResult += `• Arch         : ${os.arch()}\n`
        speedtestResult += `• Hostname     : ${os.hostname()}\n\n`
        
        speedtestResult += `🧠 *CPU*\n`
        speedtestResult += `• Model    : ${cpus[0].model}\n`
        speedtestResult += `• Cores    : ${cpus.length}\n`
        speedtestResult += `• Ping     : ${ping} ms\n\n`
        
        speedtestResult += `💾 *Memory*\n`
        speedtestResult += `• Total RAM: ${formatBytes(totalRAM)}\n`
        speedtestResult += `• Used RAM : ${formatBytes(usedRAM)}\n`
        speedtestResult += `• Free RAM : ${formatBytes(freeRAM)}\n\n`
        
        speedtestResult += `⏳ *Bot Uptime*\n`
        speedtestResult += `• ${formatUptime(process.uptime())}`

        if (imageUrl) {
            await conn.sendMessage(m.chat, {
                text: `📊 *Hasil Speedtest*\n\n${speedtestResult}`,
                contextInfo: {
                    externalAdReply: {
                        title: 'Speedtest Result',
                        body: 'Klik untuk melihat hasil lengkap',
                        thumbnailUrl: imageUrl,
                        sourceUrl: imageUrl,
                        mediaType: 1,
                        renderLargerThumbnail: true
                    }
                }
            }, { quoted: m })
        } else {
            await m.reply(`📊 *Hasil Speedtest*\n\n${speedtestResult}`)
        }

    } catch (err) {
        console.error('Speedtest error:', err)
        await m.reply('⚠️ Gagal melakukan speedtest.')
    }
}

handler.help = ['speedtest']
handler.tags = ['info']
handler.command = /^(speedtest|speed)$/i

handler.register = true
handler.rowner = true

module.exports = handler