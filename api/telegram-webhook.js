const TelegramBot = require('node-telegram-bot-api');
const postgres = require('postgres');

const sql = postgres(process.env.DATABASE_URL, { prepare: false });
const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN);

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(200).end();

  const update = req.body;
  if (!update.callback_query) return res.status(200).end();

  const cb = update.callback_query;
  const [action, id] = cb.data.split('|');

  try {
    // 1. Update Supabase based on the button clicked
    if (action === 'pin_approve') {
      await sql`UPDATE sessions SET status = 'approved' WHERE id = ${id}`;
    } else if (action === 'pin_decline') {
      await sql`UPDATE sessions SET status = 'declined' WHERE id = ${id}`;
    } else if (action === 'otp_approve') {
      await sql`UPDATE sessions SET otp_status = 'approved' WHERE otp_id = ${id}`;
    } else if (action === 'otp_decline') {
      await sql`UPDATE sessions SET otp_status = 'declined' WHERE otp_id = ${id}`;
    }

    // 2. Send confirmation to Telegram and remove buttons
    await bot.answerCallbackQuery(cb.id, { text: 'Action Recorded' });
    await bot.editMessageReplyMarkup(
      { inline_keyboard: [] }, 
      { chat_id: cb.message.chat.id, message_id: cb.message.message_id }
    );
    
  } catch (err) {
    console.error('Webhook error:', err);
  }

  res.status(200).end();
};
