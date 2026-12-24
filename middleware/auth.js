const crypto = require('crypto');

const SECRET = process.env.SESSION_SECRET || 'dev-secret';

function signUserId(userId) {
  const payload = String(userId);
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  return Number(payload);
}

function requireAuth(req, res, next) {
  const userId = verifyToken(req.cookies.ct_session);
  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  req.userId = userId;
  next();
}

module.exports = { signUserId, verifyToken, requireAuth };