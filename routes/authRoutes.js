const router = require('express').Router();
const { register, login, profile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { createAuthRateLimiter } = require('../middleware/authRateLimitMiddleware');
const { validateRegister, validateLogin } = require('../middleware/authValidationMiddleware');

router.post('/register', createAuthRateLimiter(), validateRegister, register);
router.post('/login', createAuthRateLimiter(), validateLogin, login);
router.get('/profile', protect, profile);

module.exports = router;
