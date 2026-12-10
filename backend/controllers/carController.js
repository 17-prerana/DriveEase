const { findCarById, listCars, createCar: insertCar, updateCar: modifyCar, deleteCar: removeCar } = require('../repositories/carRepository');
const { parsePagination, paginationMeta } = require('../middleware/pagination');

async function getCars(req, res, next) {
  try {
    const pagination = parsePagination(req.query);
    const result = await listCars({ includeUnavailable: req.query.available === 'false', ...pagination });
    const cars = result.cars;
    const total = result.total;
    res.json({ success: true, count: cars.length, pagination: paginationMeta({ ...pagination, total }), cars });
  } catch (error) { next(error); }
}
async function getCar(req, res, next) {
  try { const car = await findCarById(req.params.id); if (!car) return res.status(404).json({ success: false, message: 'Car not found' }); res.json({ success: true, car }); } catch (error) { next(error); }
}
async function createCar(req, res, next) { try { res.status(201).json({ success: true, car: await insertCar(req.body) }); } catch (error) { next(error); } }
async function updateCar(req, res, next) { try { const car = await modifyCar(req.params.id, req.body); if (!car) return res.status(404).json({ success: false, message: 'Car not found' }); res.json({ success: true, car }); } catch (error) { next(error); } }
async function deleteCar(req, res, next) { try { const deleted = await removeCar(req.params.id); if (!deleted) return res.status(404).json({ success: false, message: 'Car not found' }); res.json({ success: true, message: 'Car deleted successfully' }); } catch (error) { next(error); } }
module.exports = { getCars, getCar, createCar, updateCar, deleteCar };
