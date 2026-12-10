const { countUsers } = require('../repositories/userRepository');
const { countCars, countAvailableCars } = require('../repositories/carRepository');
const { countBookings, totalCompletedRevenue } = require('../repositories/bookingRepository');

async function dashboard(req, res, next) {
  try {
    const [totalUsers, totalCars, availableCars, totalBookings, totalRevenue] = await Promise.all([countUsers(), countCars(), countAvailableCars(), countBookings(), totalCompletedRevenue()]);
    res.json({ success: true, dashboard: { totalUsers, totalCars, availableCars, totalBookings, totalRevenue } });
  } catch (error) { next(error); }
}

module.exports = { dashboard };
