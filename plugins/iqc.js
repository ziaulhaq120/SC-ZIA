const axios = require("axios");

const handler = async (m, { conn, text, command }) => {
  if (!text) return m.reply(`Contoh: .${command} hy`);
  
  await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });

  try {
    const start = Date.now();
    
    let [messageText, time = "11:26", carrierName = "INDOSAT OOREDOO", batteryPercentage = "88", signalStrength = "4", emojiStyle = "apple"] = text.split("|").map(v => v.trim());
    
    const apiUrl = `https://brat.siputzx.my.id/iphone-quoted?messageText=${encodeURIComponent(messageText)}&time=${encodeURIComponent(time)}&carrierName=${encodeURIComponent(carrierName)}&batteryPercentage=${batteryPercentage}&signalStrength=${signalStrength}&emojiStyle=${emojiStyle}`;
    
    const response = await axios.get(apiUrl, { responseType: 'arraybuffer' });

    await conn.sendMessage(m.chat, { 
      image: response.data, 
      caption: `📱 *iPhone Quote Generated*\n\n` +
               `💬 *Pesan:* ${messageText}\n` +
               `⏰ *Waktu:* ${time}\n` +
               `📶 *Carrier:* ${carrierName}\n` +
               `🔋 *Baterai:* ${batteryPercentage}%\n` +
               `📡 *Sinyal:* ${signalStrength}/4\n` +
               `🎨 *Emoji:* ${emojiStyle}\n` +
               `⚡ *Kecepatan:* ${Date.now() - start} ms\n\n` +
               `> *iqc - iPhone Quote Generator*`
    }, { quoted: m });
    
    await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });

  } catch (err) {
    console.error(err);
    await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
    m.reply("❌ Error");
  }
};

handler.command = /^(iqc|iphonequote)$/i;
handler.help = ["iqc"];
handler.tags = ["maker"];
handler.limit = 2;

module.exports = handler;