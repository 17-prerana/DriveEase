const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const tokenFor = (user) => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
const safeUser = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role });

async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, message: 'name, email and password are required' });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10), role: role === 'admin' ? 'admin' : 'customer' });
    res.status(201).json({ success: true, message: 'Registration successful', token: tokenFor(user), user: safeUser(user) });
  } catch (error) { next(error); }
}

async function login(req, res, next) {
  try {
    const user = await User.findOne({ email: req.body.email }).select('+password');
    if (!user || !(await bcrypt.compare(req.body.password || '', user.password))) return res.status(401).json({ success: false, message: 'Invalid email or password' });
    res.json({ success: true, message: 'Login successful', token: tokenFor(user), user: safeUser(user) });
  } catch (error) { next(error); }
}

async function profile(req, res) { res.json({ success: true, user: safeUser(req.user) }); }
module.exports = { register, login, profile };
