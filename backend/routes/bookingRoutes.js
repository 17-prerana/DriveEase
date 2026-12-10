const router = require('express').Router();
const controller = require('../controllers/bookingController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
router.use(protect);
router.post('/', controller.createBooking); router.get('/my-bookings', controller.getMyBookings); router.get('/', controller.getBookings); router.get('/:id', controller.getBooking); router.patch('/:id/cancel', controller.cancelBooking); router.patch('/:id/status', adminOnly, controller.updateStatus);
module.exports = router;
