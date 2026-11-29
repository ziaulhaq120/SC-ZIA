const axios = require('axios')
const cheerio = require('cheerio')
const moment = require('moment-timezone')

async function infoTourney() {
    const url = 'https://infotourney.com/tournament/mobile-legends'
    const { data } = await axios.get(url)
    const $ = cheerio.load(data)
    const tournaments = []

    $('.items-row .item').each((_, element) => {
        const item = $(element)
        const title = item.find('h2[itemprop="name"] a').text().trim()
        const link = item.find('h2[itemprop="name"] a').attr('href')
        const image = item.find('p img').attr('src')
        let datePublished = item.find('time[itemprop="datePublished"]').attr('datetime')

        if (datePublished) {
            datePublished = moment(datePublished).tz('Asia/Jakarta').format('DD/MM/YYYY HH:mm')
        }

        const descriptionHtml = item.find('p[style="text-align: center;"]').html() || ""
        const [rawDescription, rawInfo] = descriptionHtml.split('<br>').map(text => text.trim())
        const description = rawDescription ? rawDescription.replace(/&nbsp;/g, ' ') : ""
        const info = rawInfo ? rawInfo.replace(/&nbsp;/g, ' ') : ""
        const tags = []
        
        item.find('.tags a').each((_, tagElement) => {
            tags.push($(tagElement).text().trim())
        })

        tournaments.push({
            title,
            imageUrl: new URL(image, url).href,
            datePublished,
            description,
            info,
            tags,
            url: new URL(link, url).href
        })
    })

    return tournaments
}

let handler = async (m, { conn }) => {
    try {
        await m.reply('⏳ Sedang mengambil data turnamen...')
        const tournaments = await infoTourney()
        
        if (!tournaments.length) return m.reply('⚠️ Tidak ada turnamen ditemukan.')

        const shuffled = tournaments.sort(() => 0.5 - Math.random())
        const selected = shuffled.slice(0, Math.min(10, tournaments.length))

        for (let tournament of selected) {
            let text = `🏆 *${tournament.title}*\n\n`
            text += `📅 *Tanggal:* ${tournament.datePublished || 'Tidak tersedia'}\n`
            text += `📝 *Deskripsi:* ${tournament.description || 'Tidak ada deskripsi'}\n`
            text += `ℹ️ *Info Tambahan:* ${tournament.info || 'Tidak ada informasi tambahan'}\n`
            text += `🏷️ *Tags:* ${tournament.tags.join(', ') || 'Tidak ada tag'}\n`
            text += `🔗 *Link:* ${tournament.url}`

            await conn.sendMessage(m.chat, {
                image: { url: tournament.imageUrl },
                caption: text
            }, { quoted: m })

            // jeda biar ga ke-detect spam
            await new Promise(resolve => setTimeout(resolve, 1000))
        }
        
    } catch (e) {
        console.error(e)
        m.reply('❌ Terjadi kesalahan: ' + e.message)
    }
}

handler.help = ['mltournament']
handler.command = ['mltournament', 'mlturney']
handler.tags = ['internet']

module.exports = handler