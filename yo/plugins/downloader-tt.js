const axios = require('axios')

function bar(p){
let total = 10
let filled = Math.floor(p/10)
return '█'.repeat(filled)+'░'.repeat(total-filled)+' '+p+'%'
}

async function tiktok(query){
const encodedParams = new URLSearchParams()
encodedParams.set('url',query)
encodedParams.set('hd','1')

const res = await axios({
method:'POST',
url:'https://tikwm.com/api/',
headers:{
'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8',
'User-Agent':'Mozilla/5.0'
},
data:encodedParams
})

return res.data
}

let handler = async (m,{conn,text,usedPrefix,command})=>{

if(!text) throw `Masukkan URL TikTok!

Contoh:
${usedPrefix+command} https://vt.tiktok.com/xxxx`

let load = await conn.sendMessage(m.chat,{text:bar(1)},{quoted:m})

const edit = async p=>{
await conn.sendMessage(m.chat,{text:bar(p),edit:load.key})
}

try{

await edit(10)

let cleanedUrl = text.split('?')[0]

await edit(25)

const res = await tiktok(cleanedUrl)
const data = res?.data
if(!data) throw 'gagal ambil data'

await edit(45)

const caption = `乂 *T I K T O K*

📌 *Judul:* ${data.title || '-'}`

if(Array.isArray(data.images) && data.images.length > 0){

for(let img of data.images.slice(0,5)){
const imgBuffer = (await axios.get(img,{responseType:'arraybuffer'})).data
await conn.sendMessage(m.chat,{image:imgBuffer,caption},{quoted:m})
}

}

else{

const videoUrl = data.play || data.wmplay
const videoBuffer = (await axios.get(videoUrl,{responseType:'arraybuffer'})).data

await edit(70)

await conn.sendMessage(m.chat,{
video:videoBuffer,
caption
},{quoted:m})

}

await edit(90)

if(data.music){
const audioBuffer = (await axios.get(data.music,{responseType:'arraybuffer'})).data

await conn.sendMessage(m.chat,{
audio:audioBuffer,
mimetype:'audio/mpeg'
},{quoted:m})
}

await edit(100)

}catch(e){
console.error(e)
m.reply('⚠️ gagal mengambil konten TikTok')
}

}

handler.help=['tiktok <url>']
handler.command=/^(tiktok|tt|tiktokdl|tiktoknowm)$/i
handler.tags=['downloader']
handler.limit=5
handler.register=true

module.exports = handler