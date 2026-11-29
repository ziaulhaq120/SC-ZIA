const axios = require('axios');

let handler = async (m, { conn }) => {
    try {
        // Send loading reaction
        await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });

        // 1. First try main API
        let post;
        try {
            const { data } = await axios.get('https://api.siputzx.my.id/api/r/lahelu', {
                timeout: 10000
            });
            
            if (!data?.status || !data.data?.length) throw new Error('Invalid API response');
            post = data.data[Math.floor(Math.random() * data.data.length)];
        } catch (apiError) {
            throw apiError;
        }

        // Validate post data
        if (!post) throw new Error('No valid post found');

        // Build caption
        const caption = buildCaption(post);

        // Send media with smart fallback
        await sendMediaWithFallback(conn, m.chat, post, caption);

    } catch (error) {
        console.error('Final error:', error);
        await conn.sendMessage(m.chat, { 
            text: "⚠️ Gagal mengambil konten. Coba cara manual:\n" +
                  "1. Buka https://lahelu.com\n" +
                  "2. Cari konten trending\n" +
                  "3. Share link ke sini",
            contextInfo: {
                mentionedJid: [m.sender]
            }
        });
    }
};

// Helper functions
function buildCaption(post) {
    return `*${post.title || '📌 Post Lahelu'}*\n\n` +
           `👤 ${post.userInfo?.username || post.userUsername?.split('/user/')[1] || 'Anonim'}\n` +
           `⬆️ ${post.totalUpvotes || 0} Upvotes | 💬 ${post.totalComments || 0} Komentar\n` +
           `🏷️ ${post.hashtags?.join(', ') || 'Tidak ada tag'}\n\n` +
           `📅 ${formatDate(post.createTime)}\n\n` +
           `🔗 ${post.postID || 'Link tidak tersedia'}`;
}

async function sendMediaWithFallback(conn, chatId, post, caption) {
    try {
        // Try to send original media first
        if (post.mediaType === 0 && post.media) { // Image
            await conn.sendMessage(chatId, { 
                image: { url: post.media },
                caption: caption
            });
        } else if (post.mediaType === 1 && post.media) { // Video
            await conn.sendMessage(chatId, { 
                video: { url: post.media },
                caption: caption,
                thumbnail: post.mediaThumbnail ? { url: post.mediaThumbnail } : undefined
            });
        } else {
            throw new Error('Unsupported media type');
        }
    } catch (mediaError) {
        console.error('Media send failed:', mediaError);
        // Fallback to text with preview image
        await conn.sendMessage(chatId, {
            text: caption,
            ...(post.userAvatar && {
                thumbnail: { url: post.userAvatar }
            }),
            contextInfo: {
                externalAdReply: {
                    title: post.title || 'Post Lahelu',
                    body: `By ${post.userInfo?.username || 'Anonim'}`,
                    thumbnailUrl: post.userAvatar || 'https://lahelu.com/favicon.ico',
                    sourceUrl: post.postID || 'https://lahelu.com'
                }
            }
        });
    }
}

function formatDate(dateString) {
    if (!dateString) return 'Tanggal tidak diketahui';
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('id-ID', { 
            weekday: 'long', 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch {
        return dateString;
    }
}

handler.help = ['lahelu'];
handler.tags = ['internet'];
handler.command = /^(lahelu|lahelutrend|meme)$/i;

module.exports = handler;