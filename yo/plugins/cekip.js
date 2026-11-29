const fetch = require('node-fetch')

let handler = async (m, { conn, usedPrefix, command }) => {
    try {
        conn.sendMessage(m.chat, { react: { text: '⏰', key: m.key } })
        
        let res = await fetch('https://api.siputzx.my.id/ip')
        let json = await res.json()
        
        if (!res.ok) throw `${json.message || 'Gagal mengambil data IP'}`
        
        let geo = json.geo || {}
        let security = json.security || {}
        
        let hasil = `🔍 *INFO IP SERVER BOT*
        
📌 *IP Server:* ${json.ip || '-'}
📡 *ASN:* ${json.asn || '-'} (${json.organization || '-'})
🌐 *Method:* ${json.method || '-'} via ${json.protocol || '-'}

🌍 *Lokasi Server:* ${geo.city || '-'}, ${geo.country || '-'}
📍 *Region:* ${geo.region || '-'} (${geo.region_code || '-'})
🗺️ *Koordinat:* ${geo.latitude || '-'}, ${geo.longitude || '-'}
🕐 *Timezone Server:* ${geo.timezone || '-'}
🖥️ *Datacenter:* ${geo.colo || '-'}

🔒 *Keamanan:*
• TLS Version: ${security.tls_version || '-'}
• Bot Score: ${security.bot_score || '-'}
• Verified Bot: ${security.verified_bot ? 'Ya' : 'Tidak'}`

        await conn.sendMessage(m.chat, { text: hasil }, { quoted: m })
        conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
        
    } catch (e) {
        console.error(e)
        conn.sendMessage(m.chat, { react: { text: '✖️', key: m.key } })
        conn.sendMessage(m.chat, { text: `❌ Error: ${e.message || e}` }, { quoted: m })
    }
}

handler.help = ['cekip']
handler.tags = ['tools']
handler.command = /^(cekip|myip|serverip)$/i
handler.limit = true

module.exports = handler