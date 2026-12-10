const router = require('express').Router();
const controller = require('../controllers/carController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { validateCar } = require('../middleware/carValidationMiddleware');
router.get('/', controller.getCars); router.get('/:id', controller.getCar); router.post('/', protect, adminOnly, validateCar(), controller.createCar); router.put('/:id', protect, adminOnly, validateCar({ partial: true }), controller.updateCar); router.delete('/:id', protect, adminOnly, controller.deleteCar);
module.exports = router;
