const axios = require("axios");

module.exports = async (conn) => {
  let lastGempa = null;

  setInterval(async () => {
    try {
      const { data } = await axios.get("https://api.privatezia.biz.id/api/info/gempa");
      const gempa = data.result;

      if (!gempa || !gempa.waktu) return;
      if (gempa.waktu === lastGempa) return;
      lastGempa = gempa.waktu;

      let teks = `📢 *Informasi Gempa Terkini*\n\n` +
        `📆 *Waktu:* ${gempa.waktu}\n` +
        `📍 *Lokasi:* ${gempa.wilayah}\n` +
        `📊 *Magnitude:* ${gempa.magnitude}\n` +
        `📏 *Kedalaman:* ${gempa.kedalaman}\n` +
        `🧭 *Koordinat:* ${gempa.koordinat.lintang}, ${gempa.koordinat.bujur}\n` +
        `💢 *Dirasakan:* ${gempa.dirasakan}\n` +
        `🌊 *Potensi Tsunami:* ${gempa.potensi_tsunami}\n\n` +
        `© BMKG via zia-MD`;

      let groups = Object.entries(conn.chats)
        .filter(([jid, chat]) => jid.endsWith('@g.us') && chat.isChats)
        .map(([jid]) => jid);

      for (let i = 0; i < groups.length; i++) {
        const jid = groups[i];
        await conn.sendMessage(jid, {
          image: { url: gempa.shakemap },
          caption: teks
        });

        console.log(`[AutoGempa] Dikirim ke grup ${jid} (${i + 1}/${groups.length})`);

        if (i < groups.length - 1) {
          await delay(1000 * 60 * 2); // jeda 2 menit antar grup
        }
      }

    } catch (err) {
      console.error("[AutoGempa] Error:", err);
    }
  }, 1000 * 60 * 5); // cek setiap 5 menit
};

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}