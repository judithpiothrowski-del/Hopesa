module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  
  // For now, just return success. You can add Telegram notification logic here later.
  res.status(200).json({ ok: true, message: 'OTP resent' });
};
