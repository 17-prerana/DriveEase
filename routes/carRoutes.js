const router = require('express').Router();
const controller = require('../controllers/carController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
router.get('/', controller.getCars); router.get('/:id', controller.getCar); router.post('/', protect, adminOnly, controller.createCar); router.put('/:id', protect, adminOnly, controller.updateCar); router.delete('/:id', protect, adminOnly, controller.deleteCar);
module.exports = router;
