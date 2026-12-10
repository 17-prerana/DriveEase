const { rateLimit } = require('express-rate-limit');

const createAuthRateLimiter = () => rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res) => res.status(429).json({
    success: false,
    message: 'Too many authentication attempts. Please try again in 15 minutes.'
  })
});

module.exports = { createAuthRateLimiter };
