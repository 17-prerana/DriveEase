const Car = require('../models/Car');
const { parsePagination, paginationMeta } = require('../middleware/pagination');

async function getCars(req, res, next) {
  try {
    const filter = req.query.available === 'false' ? {} : { availability: true };
    const pagination = parsePagination(req.query);
    const [cars, total] = await Promise.all([
      Car.find(filter).sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit),
      Car.countDocuments(filter)
    ]);
    res.json({ success: true, count: cars.length, pagination: paginationMeta({ ...pagination, total }), cars });
  } catch (error) { next(error); }
}
async function getCar(req, res, next) {
  try { const car = await Car.findById(req.params.id); if (!car) return res.status(404).json({ success: false, message: 'Car not found' }); res.json({ success: true, car }); } catch (error) { next(error); }
}
async function createCar(req, res, next) { try { res.status(201).json({ success: true, car: await Car.create(req.body) }); } catch (error) { next(error); } }
async function updateCar(req, res, next) { try { const car = await Car.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }); if (!car) return res.status(404).json({ success: false, message: 'Car not found' }); res.json({ success: true, car }); } catch (error) { next(error); } }
async function deleteCar(req, res, next) { try { const car = await Car.findByIdAndDelete(req.params.id); if (!car) return res.status(404).json({ success: false, message: 'Car not found' }); res.json({ success: true, message: 'Car deleted successfully' }); } catch (error) { next(error); } }
module.exports = { getCars, getCar, createCar, updateCar, deleteCar };
