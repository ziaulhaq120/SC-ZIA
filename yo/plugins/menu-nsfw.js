const fetch = require('node-fetch')

let handler = async (m, { conn, args, usedPrefix, command }) => {
  try {
    console.log(`[NSFW] Requesting: ${command}`)
    
    const apiUrl = `https://fantox-apis.vercel.app/${command}`
    console.log(`[NSFW] API URL: ${apiUrl}`)
    
    let res = await fetch(apiUrl, { timeout: 10000 })
    
    if (!res.ok) {
      console.log(`[NSFW] API 1 failed: ${res.status}`)
      throw new Error(`API returned ${res.status}`)
    }
    
    let json = await res.json()
    
    if (!json.url) {
      console.log('[NSFW] No URL in response')
      throw '❎ Error: No image URL received'
    }
    
    conn.sendMessage(m.chat, { react: { text: '⏰', key: m.key } })
    
    conn.sendFile(m.chat, json.url, 'img.jpg', `🚩 Random ${command}`, m)
    .then(() => conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }))
    .catch(() => conn.sendMessage(m.chat, { react: { text: '✖️', key: m.key } }))
    
  } catch (error) {
    console.error('[NSFW] Error:', error)
    conn.sendMessage(m.chat, { react: { text: '✖️', key: m.key } })
    
    try {
      console.log('[NSFW] Trying alternative API...')
      
      const altApis = {
        'catgirl': 'https://api.waifu.pics/sfw/neko',
        'maid': 'https://api.waifu.pics/sfw/waifu',
        'uniform': 'https://api.waifu.pics/sfw/waifu',
        'bikini': 'https://api.waifu.pics/nsfw/waifu',
        'swimsuit': 'https://api.waifu.pics/nsfw/waifu',
        'schoolswimsuit': 'https://api.waifu.pics/nsfw/waifu',
        'white': 'https://api.waifu.pics/sfw/waifu',
        'barefoot': 'https://api.waifu.pics/sfw/waifu',
        'touhou': 'https://api.waifu.pics/sfw/waifu',
        'gamecg': 'https://api.waifu.pics/sfw/waifu',
        'hololive': 'https://api.waifu.pics/sfw/waifu',
        'uncensored': 'https://api.waifu.pics/nsfw/waifu',
        'sunglasses': 'https://api.waifu.pics/sfw/waifu',
        'glasses': 'https://api.waifu.pics/sfw/waifu',
        'shirtlift': 'https://api.waifu.pics/nsfw/waifu',
        'chain': 'https://api.waifu.pics/nsfw/waifu',
        'fingering': 'https://api.waifu.pics/nsfw/waifu',
        'flatchest': 'https://api.waifu.pics/nsfw/waifu',
        'torncloth': 'https://api.waifu.pics/nsfw/waifu',
        'bondage': 'https://api.waifu.pics/nsfw/waifu',
        'demon': 'https://api.waifu.pics/sfw/waifu',
        'wet': 'https://api.waifu.pics/nsfw/waifu',
        'pantypull': 'https://api.waifu.pics/nsfw/waifu',
        'headdress': 'https://api.waifu.pics/sfw/waifu',
        'headphone': 'https://api.waifu.pics/sfw/waifu',
        'tie': 'https://api.waifu.pics/sfw/waifu',
        'anusview': 'https://api.waifu.pics/nsfw/waifu',
        'shorts': 'https://api.waifu.pics/sfw/waifu',
        'stokings': 'https://api.waifu.pics/sfw/waifu',
        'topless': 'https://api.waifu.pics/nsfw/waifu',
        'beach': 'https://api.waifu.pics/sfw/waifu',
        'bunnygirl': 'https://api.waifu.pics/sfw/waifu',
        'bunnyear': 'https://api.waifu.pics/sfw/waifu',
        'idol': 'https://api.waifu.pics/sfw/waifu',
        'vampire': 'https://api.waifu.pics/sfw/waifu',
        'gun': 'https://api.waifu.pics/sfw/waifu',
        'bra': 'https://api.waifu.pics/nsfw/waifu',
        'nobra': 'https://api.waifu.pics/nsfw/waifu',
        'whitehair': 'https://api.waifu.pics/sfw/waifu',
        'blonde': 'https://api.waifu.pics/sfw/waifu',
        'pinkhair': 'https://api.waifu.pics/sfw/waifu',
        'bed': 'https://api.waifu.pics/nsfw/waifu',
        'ponytail': 'https://api.waifu.pics/sfw/waifu',
        'nude': 'https://api.waifu.pics/nsfw/waifu',
        'dress': 'https://api.waifu.pics/sfw/waifu',
        'underwear': 'https://api.waifu.pics/nsfw/waifu',
        'foxgirl': 'https://api.waifu.pics/sfw/waifu',
        'skirt': 'https://api.waifu.pics/sfw/waifu',
        'sex': 'https://api.waifu.pics/nsfw/waifu',
        'sex2': 'https://api.waifu.pics/nsfw/waifu',
        'sex3': 'https://api.waifu.pics/nsfw/waifu',
        'breast': 'https://api.waifu.pics/nsfw/waifu',
        'twintail': 'https://api.waifu.pics/sfw/waifu',
        'spreadpussy': 'https://api.waifu.pics/nsfw/waifu',
        'tears': 'https://api.waifu.pics/sfw/waifu',
        'seethrough': 'https://api.waifu.pics/nsfw/waifu',
        'breasthold': 'https://api.waifu.pics/nsfw/waifu',
        'drunk': 'https://api.waifu.pics/sfw/waifu',
        'fateseries': 'https://api.waifu.pics/sfw/waifu',
        'spreadlegs': 'https://api.waifu.pics/nsfw/waifu',
        'openshirt': 'https://api.waifu.pics/nsfw/waifu',
        'headband': 'https://api.waifu.pics/sfw/waifu',
        'food': 'https://api.waifu.pics/sfw/waifu',
        'close': 'https://api.waifu.pics/sfw/waifu',
        'tree': 'https://api.waifu.pics/sfw/waifu',
        'nipples': 'https://api.waifu.pics/nsfw/waifu',
        'erectnipples': 'https://api.waifu.pics/nsfw/waifu',
        'horns': 'https://api.waifu.pics/sfw/waifu',
        'greenhair': 'https://api.waifu.pics/sfw/waifu',
        'wolfgirl': 'https://api.waifu.pics/sfw/waifu'
      }
      
      if (altApis[command]) {
        let altRes = await fetch(altApis[command], { timeout: 10000 })
        let altJson = await altRes.json()
        
        if (altJson.url) {
          conn.sendMessage(m.chat, { react: { text: '⏰', key: m.key } })
          conn.sendFile(m.chat, altJson.url, 'img.jpg', `🚩 Random ${command} (Ini Sayang)`, m)
          .then(() => conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }))
          .catch(() => conn.sendMessage(m.chat, { react: { text: '✖️', key: m.key } }))
          return
        }
      }
      
      m.reply(`❌ Gagal mengambil gambar ${command}.\nAPI sedang tidak tersedia.`)
      
    } catch (altError) {
      console.error('[NSFW] Alt API error:', altError)
      m.reply(`❌ Gagal memproses permintaan.\nError: ${error.message || 'Unknown'}`)
    }
  }
}

const allCommands = [
  'swimsuit', 'schoolswimsuit', 'white', 'barefoot', 'touhou', 'gamecg', 'hololive', 
  'uncensored', 'sunglasses', 'glasses', 'shirtlift', 'chain', 'fingering', 'flatchest', 
  'torncloth', 'bondage', 'demon', 'wet', 'pantypull', 'headdress', 'headphone', 'tie', 
  'anusview', 'shorts', 'stokings', 'topless', 'beach', 'bunnygirl', 'bunnyear', 'idol', 
  'vampire', 'gun', 'maid', 'bra', 'nobra', 'bikini', 'whitehair', 'blonde', 'pinkhair', 
  'bed', 'ponytail', 'nude', 'dress', 'underwear', 'foxgirl', 'uniform', 'skirt', 'sex', 
  'sex2', 'sex3', 'breast', 'twintail', 'spreadpussy', 'tears', 'seethrough', 'breasthold', 
  'drunk', 'fateseries', 'spreadlegs', 'openshirt', 'headband', 'food', 'close', 'tree', 
  'nipples', 'erectnipples', 'horns', 'greenhair', 'wolfgirl', 'catgirl'
]

handler.help = allCommands
handler.command = allCommands
handler.tags = ['premium', 'nsfw']
handler.premium = true
handler.private = false

module.exports = handler

function pickRandom(list) {
  return list[Math.floor(list.length * Math.random())]
}