const { findCarById } = require('../repositories/carRepository');
const { findBookingById, findOverlappingBooking, createBooking: insertBooking, listBookings, updateBookingStatus: changeBookingStatus, cancelBooking: markCancelled } = require('../repositories/bookingRepository');
const { canTransition } = require('./bookingLifecycle');
const { parsePagination, paginationMeta } = require('../middleware/pagination');
const { validDates } = require('./bookingDates');

async function createBooking(req, res, next) {
  try {
    const { car: carId, pickupDate, returnDate } = req.body;
    const dates = validDates(pickupDate, returnDate);
    if (!dates) return res.status(400).json({ success: false, message: 'Dates must be valid, pickupDate cannot be in the past, and returnDate must be later' });
    const car = await findCarById(carId);
    if (!car) return res.status(404).json({ success: false, message: 'Car not found' });
    if (!car.availability) return res.status(409).json({ success: false, message: 'Car is not available for booking' });
    const pickup = dates.pickup.toISOString();
    const returned = dates.returned.toISOString();
    if (await findOverlappingBooking(carId, pickup, returned)) return res.status(409).json({ success: false, message: 'Car is already booked for the selected dates' });
    const totalDays = Math.ceil((dates.returned - dates.pickup) / 86400000);
    const booking = await insertBooking({ userId: req.user._id, carId, pickupDate: pickup, returnDate: returned, totalDays, totalAmount: car.pricePerDay * totalDays });
    res.status(201).json({ success: true, message: 'Booking created successfully', booking });
  } catch (error) { next(error); }
}

async function getBookings(req, res, next) {
  try {
    const pagination = parsePagination(req.query);
    const result = await listBookings({ userId: req.user._id, admin: req.user.role === 'admin', ...pagination });
    res.json({ success: true, count: result.bookings.length, pagination: paginationMeta({ ...pagination, total: result.total }), bookings: result.bookings });
  } catch (error) { next(error); }
}

async function getMyBookings(req, res, next) {
  try {
    const pagination = parsePagination(req.query);
    const result = await listBookings({ userId: req.user._id, admin: false, ...pagination });
    res.json({ success: true, count: result.bookings.length, pagination: paginationMeta({ ...pagination, total: result.total }), bookings: result.bookings });
  } catch (error) { next(error); }
}

async function getBooking(req, res, next) {
  try {
    const booking = await findBookingById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (req.user.role !== 'admin' && booking.user._id.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'You can view only your own bookings' });
    res.json({ success: true, booking });
  } catch (error) { next(error); }
}

async function cancelBooking(req, res, next) {
  try {
    const booking = await findBookingById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (req.user.role !== 'admin' && booking.user._id.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'You can cancel only your own bookings' });
    if (booking.status === 'completed') return res.status(400).json({ success: false, message: 'Completed bookings cannot be cancelled' });
    const updated = booking.status === 'cancelled' ? booking : await markCancelled(req.params.id);
    res.json({ success: true, message: 'Booking cancelled successfully', booking: updated });
  } catch (error) { next(error); }
}

async function updateStatus(req, res, next) {
  try {
    const allowed = ['pending', 'confirmed', 'cancelled', 'completed'];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ success: false, message: 'Invalid booking status' });
    const booking = await findBookingById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (!canTransition(booking.status, req.body.status)) return res.status(400).json({ success: false, message: `Cannot change booking status from ${booking.status} to ${req.body.status}` });
    const updated = await changeBookingStatus(req.params.id, req.body.status);
    res.json({ success: true, message: 'Booking status updated', booking: updated });
  } catch (error) { next(error); }
}

module.exports = { createBooking, getBookings, getMyBookings, getBooking, cancelBooking, updateStatus };
