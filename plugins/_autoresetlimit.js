module.exports = {
  before: async function all(m) {
    const jakarta = new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' });
    const current = new Date(jakarta);
    
    if (current.getHours() === 0 && current.getMinutes() === 0) {
      let list = Object.entries(global.db.data.users);
      let resetCount = 0;
      let skipCount = 0;
      let resetUsers = [];
      
      list.forEach(([user, data]) => {
        if (data.limit < 50) {
          data.limit = 50;
          resetCount++;
          resetUsers.push(user);
        } else {
          skipCount++;
        }
      });
      
      const logMessage = `[AUTORESET LIMIT] Selesai pada ${current}
- User direset (limit < 50): ${resetCount} user
- User dilewati (limit >= 50): ${skipCount} user`;
      
      console.log(logMessage);
      
      if (resetCount > 0 && m.conn) {
        try {
          const groupId = '120363355409359253@g.us';
          const notifMessage = `AUTORESET LIMIT HARIAN

Waktu: ${current}
Total user direset: ${resetCount} user
User dengan limit di atas 50 tidak direset: ${skipCount} user

Limit user yang di bawah 50 telah di reset menjadi 50.`;
          
          await m.conn.sendMessage(groupId, {
            text: notifMessage
          });
          
          console.log(`Notifikasi dikirim ke grup: ${groupId}`);
        } catch (err) {
          console.error('Gagal mengirim notifikasi ke grup:', err.message);
        }
      }
    }
  }
}