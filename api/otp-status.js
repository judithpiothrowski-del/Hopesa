const postgres = require('postgres');
const sql = postgres(process.env.DATABASE_URL, { prepare: false });

module.exports = async (req, res) => {
  const otpId = req.query.id; // e.g., /api/otp-status?id=otp_123

  if (!otpId) return res.status(400).json({ ok: false });

  try {
    const [session] = await sql`SELECT otp_status FROM sessions WHERE otp_id = ${otpId}`;
    if (!session) return res.status(404).json({ ok: false, error: 'not_found' });
    
    res.status(200).json({ ok: true, status: session.otp_status });
  } catch (err) {
    res.status(500).json({ ok: false });
  }
};
