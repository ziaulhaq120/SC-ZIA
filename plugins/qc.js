const axios = require('axios')

function bar(p){
let total = 10
let filled = Math.floor(p/10)
return '█'.repeat(filled)+'░'.repeat(total-filled)+' '+p+'%'
}

let handler = async (m,{conn,text})=>{

if(!text) return m.reply('contoh:\n.qc halo dunia|zia')

let load = await conn.sendMessage(m.chat,{text:bar(1)},{quoted:m})

const edit = async p=>{
await conn.sendMessage(m.chat,{text:bar(p),edit:load.key})
}

try{

await edit(10)

let [teks,nama] = text.split('|')
if(!teks) throw 'masukkan teks'

if(!nama) nama = m.pushName || 'User'

await edit(25)

let pfp = await conn.profilePictureUrl(m.sender,'image')
.catch(()=> 'https://telegra.ph/file/6880771d069f6ed5c05c7.jpg')

await edit(40)

const payload = {
messages:[
{
from:{
id:1,
first_name:nama,
last_name:"",
name:nama,
photo:{ url: pfp }
},
text:teks,
entities:[],
avatar:true,
media:{ url:"" },
mediaType:"",
replyMessage:{
name:"",
text:"",
entities:[],
chatId:1
}
}
],
backgroundColor:"#292232",
width:512,
height:512,
scale:2,
type:"quote",
format:"png",
emojiStyle:"apple"
}

await edit(60)

const res = await axios.post(
'https://brat.siputzx.my.id/quoted',
payload,
{ responseType:'arraybuffer' }
)

await edit(80)

const buffer = res.data

await conn.sendImageAsSticker(
m.chat,
buffer,
m,
{ packname: global.packname, author: global.author }
)

await edit(100)

}catch(e){
console.error(e)
m.reply('gagal membuat qc')
}

}

handler.help=['qc <text>|<name>']
handler.tags=['sticker']
handler.command=/^qc$/i
handler.limit=true

module.exports = handler