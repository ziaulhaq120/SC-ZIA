const { areJidsSameUser } = require("@adiwajshing/baileys");

let handler = async (m, { conn, participants }) => {
   try {
       let members = [];
       let adminCount = 0;
       
       // Ambil semua participant
       for (let user of participants) {
           // Skip jika: bot atau pengirim command
           if (user.id === conn.user.id) continue; // Bot
           if (user.id === m.sender) continue; // Pengirim command
           
           // Cek apakah user adalah admin atau owner
           if (user.admin === 'admin' || user.admin === 'superadmin') {
               adminCount++;
               continue; // Skip admin dan owner
           }
           
           members.push(user.id);
       }
       
       if (members.length === 0) {
           return m.reply(`Gak ada member biasa di grup ini! Total admin/owner: ${adminCount}`);
       }
       
       await m.reply(`Akan ngekick ${members.length} member biasa...\nAdmin/owner aman (${adminCount} orang)`);
       
       // Kick semua member biasa sekaligus
       await conn.groupParticipantsUpdate(m.chat, members, "remove");
       
       await m.reply(`✅ Sukses ngekick ${members.length} member biasa!\n📊 Sisa admin/owner: ${adminCount} orang`);
       
   } catch (error) {
       console.error(error);
       await m.reply(`❌ Gagal ngekick: ${error.message}`);
   }
};

handler.tags = ['group']
handler.help = ['kickall']
handler.command = /^(kickall)$/i;

handler.admin = true;
handler.group = true;
handler.botAdmin = true;
handler.owner = true;

module.exports = handler;