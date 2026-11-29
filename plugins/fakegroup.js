const axios = require('axios')
const FormData = require('form-data')

function bar(p){
let total = 10
let filled = Math.floor(p/10)
return '█'.repeat(filled)+'░'.repeat(total-filled)+' '+p+'%'
}

async function upload(buffer){
const form = new FormData()
form.append('files[]',buffer,'image.jpg')

const res = await axios.post(
'https://uguu.se/upload.php',
form,
{headers:form.getHeaders()}
)

return res.data.files[0].url
}

let handler = async (m,{conn,text})=>{

const q = m.quoted ? m.quoted : m
const mime = (q.msg || q).mimetype || ''

if(!text) throw `Contoh:

(reply gambar)
.fakegroup Zia Community`

try{

let load = await conn.sendMessage(m.chat,{text:bar(1)},{quoted:m})

const edit = async p=>{
await conn.sendMessage(m.chat,{text:bar(p),edit:load.key})
}

await edit(10)

let url
let title = text

const parts = text.split(/\s+/)

if(/^https?:\/\//i.test(parts[0])){
url = parts.shift()
title = parts.join(' ')
}

await edit(30)

if(!url){
if(!mime) throw 'gambar tidak ditemukan'

const buffer = await q.download()

await edit(50)

url = await upload(buffer)
}

await edit(70)

const number = m.sender.split('@')[0]

const now = new Date()
const time = now.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})

const endpoint = `https://api.zenzxz.my.id/maker/fakegroup?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}&number=${encodeURIComponent(number)}&time=${encodeURIComponent(time)}`

await edit(85)

const res = await axios.get(endpoint,{responseType:'arraybuffer'})

await conn.sendMessage(m.chat,{
image:res.data
},{quoted:m})

await edit(100)

}catch(e){
console.log(e)
m.reply('🍂 Gagal membuat Fake Group')
}

}

handler.help=['fakegroup <nama group>']
handler.tags=['maker']
handler.command=/^fakegroup$/i
handler.limit=false

module.exports = handler