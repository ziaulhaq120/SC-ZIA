const axios = require("axios")

const token = "BQCjZjM3HfJpW8MBe4BeCuRjJ7OyB9_EpL1Q5GSdJCmtK6l_M8SEy0zm-6SJUofFqrIaujOP7sJ9jE_-w8dlDff4FRbKWQ3RVQ1Z-jXt6qd9j8GjJmMxyJmeS9_qa06LQjFxyg7M2lCPk9bD7pcsLbrsMirghAQ6YMGByhws8h5gn602H8-8xKr-2YrPzlZ0YBIsfwex9Xg-QoIv4TS8tZYn9VZKYRt04EyVmfk8erJuuFqo5D6TL-omUxRC__JssX6wBKm6EYqUUtf0QveO1rUjzgrgFtmIQnq2hradDXYbP0_SkBvWyBvcFjIrurpkPtaZ"

let handler = async (m, { conn, text }) => {
if (!text) return m.reply("Masukkan judul lagu atau link Spotify")

try {

await conn.sendMessage(m.chat,{react:{text:"🕐",key:m.key}})

let spotifyUrl

if(text.includes("open.spotify.com/track")){

spotifyUrl = text

}else{

let res = await axios.get("https://api.spotify.com/v1/search",{
headers:{Authorization:`Bearer ${token}`},
params:{
q:text,
type:"track",
limit:1
}
})

let track = res.data.tracks.items[0]
if(!track) throw "Lagu tidak ditemukan"

spotifyUrl = track.external_urls.spotify

}

let { data } = await axios.post(
"https://gamepvz.com/api/download/get-url",
{ url: spotifyUrl },
{ headers:{
"content-type":"application/json",
"origin":"https://gamepvz.com",
"referer":"https://gamepvz.com/id",
"user-agent":"Mozilla/5.0"
}}
)

let audio = "https://gamepvz.com" + data.originalVideoUrl

await conn.sendMessage(m.chat,{
audio:{url:audio},
mimetype:"audio/mpeg",
fileName:data.title+".mp3",
contextInfo:{
externalAdReply:{
title:data.title,
body:data.authorName,
thumbnailUrl:data.coverUrl,
sourceUrl:spotifyUrl,
mediaType:1,
renderLargerThumbnail:true
}}
},{quoted:m})

await conn.sendMessage(m.chat,{react:{text:"✅",key:m.key}})

}catch(e){

await conn.sendMessage(m.chat,{react:{text:"❌",key:m.key}})
m.reply("Error: "+e.message)

}
}

handler.help = ["playspotify <judul/url>"]
handler.tags = ["downloader"]
handler.command = /^(playspotify|spotify)$/i
handler.limit = true

module.exports = handler