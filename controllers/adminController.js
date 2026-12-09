const User = require('../models/User');
const Car = require('../models/Car');
const Booking = require('../models/Booking');

async function dashboard(req, res, next) {
  try {
    const [totalUsers, totalCars, availableCars, totalBookings, revenue] = await Promise.all([
      User.countDocuments(), Car.countDocuments(), Car.countDocuments({ availability: true }), Booking.countDocuments(), Booking.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }])
    ]);
    res.json({ success: true, dashboard: { totalUsers, totalCars, availableCars, totalBookings, totalRevenue: revenue[0]?.total || 0 } });
  } catch (error) { next(error); }
}
module.exports = { dashboard };
