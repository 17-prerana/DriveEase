const jwt = require('jsonwebtoken');
const { findUserById } = require('../repositories/userRepository');

async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) return res.status(401).json({ success: false, message: 'Authentication token is required' });
    const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
    req.user = await findUserById(decoded.id);
    if (!req.user) return res.status(401).json({ success: false, message: 'User no longer exists' });
    next();
  } catch (error) { res.status(401).json({ success: false, message: 'Invalid or expired authentication token' }); }
}

function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ success: false, message: 'Admin access required' });
  next();
}

module.exports = { protect, adminOnly };
