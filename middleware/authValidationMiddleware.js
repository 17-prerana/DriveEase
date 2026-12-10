const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateRegister(req, res, next) {
  const { name, email, password } = req.body || {};
  if (typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({ success: false, message: 'Name must be at least 2 characters' });
  }
  if (typeof email !== 'string' || !emailPattern.test(email.trim())) {
    return res.status(400).json({ success: false, message: 'A valid email address is required' });
  }
  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }
  next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || !emailPattern.test(email.trim()) || typeof password !== 'string' || !password) {
    return res.status(400).json({ success: false, message: 'A valid email and password are required' });
  }
  next();
}

module.exports = { validateRegister, validateLogin };
