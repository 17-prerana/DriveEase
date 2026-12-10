const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createUser, findUserByEmail } = require('../repositories/userRepository');

const tokenFor = (user) => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
const safeUser = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role });

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const user = await createUser({ name: name.trim(), email: email.trim().toLowerCase(), password: await bcrypt.hash(password, 10), role: 'customer' });
    res.status(201).json({ success: true, message: 'Registration successful', token: tokenFor(user), user: safeUser(user) });
  } catch (error) { next(error); }
}

async function login(req, res, next) {
  try {
    const user = await findUserByEmail(req.body.email.trim().toLowerCase(), true);
    if (!user || !(await bcrypt.compare(req.body.password || '', user.password))) return res.status(401).json({ success: false, message: 'Invalid email or password' });
    res.json({ success: true, message: 'Login successful', token: tokenFor(user), user: safeUser(user) });
  } catch (error) { next(error); }
}

async function profile(req, res) { res.json({ success: true, user: safeUser(req.user) }); }
module.exports = { register, login, profile };
