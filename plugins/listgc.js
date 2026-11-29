const handler = async (m, { conn }) => {
    try {
        let allGroups = await conn.groupFetchAllParticipating();
        let groupsArray = [];

        // Loop setiap grup
        for (let [id, group] of Object.entries(allGroups)) {
            let link = 'Tidak ada link';

            try {
                // Cek apakah bot bisa ambil invite link
                const inviteCode = await conn.groupInviteCode(id);
                if (inviteCode) link = `https://chat.whatsapp.com/${inviteCode}`;
            } catch (e) {
                // Kalau gagal tetap "Tidak ada link"
            }

            groupsArray.push({
                id: id,
                name: group.subject,
                link,
                members: group.participants.length
            });
        }

        // Urutkan berdasarkan jumlah member terbanyak
        groupsArray.sort((a, b) => b.members - a.members);

        // Format output
        let listText = groupsArray.map((g, i) => {
            return `${i + 1}. Nama: ${g.name}\n   ID: ${g.id}\n   Link: ${g.link}\n   Member: ${g.members}`;
        }).join('\n\n');

        let text = `*Daftar Semua Grup*\nJumlah Grup: ${groupsArray.length}\n\n${listText}`;

        conn.sendMessage(m.chat, { text }, { quoted: m });
    } catch (err) {
        console.error(err);
        conn.sendMessage(m.chat, { text: 'Terjadi kesalahan saat mengambil daftar grup.' }, { quoted: m });
    }
};

handler.help = ['listgc'];
handler.tags = ['info'];
handler.command = /^listgc$/i;

module.exports = handler;