const Booking = require('../models/Booking');
const Car = require('../models/Car');
const { canTransition } = require('./bookingLifecycle');
const { parsePagination, paginationMeta } = require('../middleware/pagination');

function validDates(pickupDate, returnDate) {
  const pickup = new Date(pickupDate); const returned = new Date(returnDate); const today = new Date(); today.setHours(0, 0, 0, 0);
  if (!pickupDate || !returnDate || Number.isNaN(pickup.getTime()) || Number.isNaN(returned.getTime()) || returned <= pickup || pickup < today) return null;
  return { pickup, returned };
}

async function createBooking(req, res, next) {
  try {
    const { car: carId, pickupDate, returnDate } = req.body; const dates = validDates(pickupDate, returnDate);
    if (!dates) return res.status(400).json({ success: false, message: 'Dates must be valid, pickupDate cannot be in the past, and returnDate must be later' });
    const car = await Car.findById(carId); if (!car) return res.status(404).json({ success: false, message: 'Car not found' });
    if (!car.availability) return res.status(409).json({ success: false, message: 'Car is not available for booking' });
    const overlap = await Booking.findOne({ car: carId, status: { $ne: 'cancelled' }, pickupDate: { $lt: dates.returned }, returnDate: { $gt: dates.pickup } });
    if (overlap) return res.status(409).json({ success: false, message: 'Car is already booked for the selected dates' });
    const totalDays = Math.ceil((dates.returned - dates.pickup) / 86400000);
    const booking = await Booking.create({ user: req.user._id, car: carId, pickupDate: dates.pickup, returnDate: dates.returned, totalDays, totalAmount: car.pricePerDay * totalDays });
    await booking.populate(['car', 'user']); res.status(201).json({ success: true, message: 'Booking created successfully', booking });
  } catch (error) { next(error); }
}
async function getBookings(req, res, next) {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
    const pagination = parsePagination(req.query);
    const [bookings, total] = await Promise.all([
      Booking.find(filter).populate('car', 'brand model registrationNumber pricePerDay').populate('user', 'name email').sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit),
      Booking.countDocuments(filter)
    ]);
    res.json({ success: true, count: bookings.length, pagination: paginationMeta({ ...pagination, total }), bookings });
  } catch (error) { next(error); }
}
async function getMyBookings(req, res, next) {
  try {
    const filter = { user: req.user._id };
    const pagination = parsePagination(req.query);
    const [bookings, total] = await Promise.all([
      Booking.find(filter).populate('car', 'brand model registrationNumber pricePerDay').sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit),
      Booking.countDocuments(filter)
    ]);
    res.json({ success: true, count: bookings.length, pagination: paginationMeta({ ...pagination, total }), bookings });
  } catch (error) { next(error); }
}
async function getBooking(req, res, next) {
  try { const booking = await Booking.findById(req.params.id).populate('car').populate('user', 'name email'); if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' }); if (req.user.role !== 'admin' && booking.user._id.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'You can view only your own bookings' }); res.json({ success: true, booking }); } catch (error) { next(error); }
}
async function cancelBooking(req, res, next) {
  try { const booking = await Booking.findById(req.params.id); if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' }); if (req.user.role !== 'admin' && booking.user.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'You can cancel only your own bookings' }); if (booking.status === 'completed') return res.status(400).json({ success: false, message: 'Completed bookings cannot be cancelled' }); booking.status = 'cancelled'; await booking.save(); res.json({ success: true, message: 'Booking cancelled successfully', booking }); } catch (error) { next(error); }
}
async function updateStatus(req, res, next) {
  try {
    const allowed = ['pending', 'confirmed', 'cancelled', 'completed'];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ success: false, message: 'Invalid booking status' });
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (!canTransition(booking.status, req.body.status)) return res.status(400).json({ success: false, message: `Cannot change booking status from ${booking.status} to ${req.body.status}` });
    booking.status = req.body.status;
    await booking.save();
    await booking.populate('car');
    await booking.populate('user', 'name email');
    res.json({ success: true, message: 'Booking status updated', booking });
  } catch (error) { next(error); }
}
module.exports = { createBooking, getBookings, getMyBookings, getBooking, cancelBooking, updateStatus };
