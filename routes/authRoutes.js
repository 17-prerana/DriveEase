const router = require('express').Router();
const { register, login, profile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { createAuthRateLimiter } = require('../middleware/authRateLimitMiddleware');

router.post('/register', createAuthRateLimiter(), register);
router.post('/login', createAuthRateLimiter(), login);
router.get('/profile', protect, profile);

module.exports = router;
