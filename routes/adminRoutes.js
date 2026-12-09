const router = require('express').Router();
const { dashboard } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
router.get('/dashboard', protect, adminOnly, dashboard);
module.exports = router;
