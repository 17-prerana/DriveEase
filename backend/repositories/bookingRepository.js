const crypto = require('node:crypto');
const { getDb } = require('../config/db');

function mapBooking(row) {
  if (!row) return null;
  const booking = { _id: row.id, id: row.id, user: row.user_id, car: row.car_id, pickupDate: row.pickup_date, returnDate: row.return_date, totalDays: Number(row.total_days), totalAmount: Number(row.total_amount), status: row.status, createdAt: row.created_at, updatedAt: row.updated_at };
  if (row.car_id && row.car_brand !== null && row.car_brand !== undefined) booking.car = { _id: row.car_id, id: row.car_id, brand: row.car_brand, model: row.car_model, registrationNumber: row.registration_number, pricePerDay: Number(row.car_price_per_day), year: Number(row.car_year), fuelType: row.car_fuel_type, transmission: row.car_transmission, seats: Number(row.car_seats), image: row.car_image || '', availability: Boolean(row.car_availability) };
  if (row.user_name !== undefined) booking.user = { _id: row.user_id, id: row.user_id, name: row.user_name, email: row.user_email, role: row.user_role };
  return booking;
}

const select = `SELECT b.id, b.user_id, b.car_id, b.pickup_date, b.return_date, b.total_days, b.total_amount, b.status, b.created_at, b.updated_at,
  c.brand AS car_brand, c.model AS car_model, c.registration_number, c.price_per_day AS car_price_per_day, c.year AS car_year, c.fuel_type AS car_fuel_type, c.transmission AS car_transmission, c.seats AS car_seats, c.image AS car_image, c.availability AS car_availability,
  u.name AS user_name, u.email AS user_email, u.role AS user_role
  FROM bookings b LEFT JOIN cars c ON c.id = b.car_id JOIN users u ON u.id = b.user_id`;

async function findBookingById(id) {
  const db = await getDb();
  const result = await db.execute({ sql: `${select} WHERE b.id = ? LIMIT 1`, args: [id] });
  return mapBooking(result.rows[0]);
}

async function findOverlappingBooking(carId, pickupDate, returnDate) {
  const db = await getDb();
  const result = await db.execute({ sql: `SELECT id FROM bookings WHERE car_id = ? AND status != 'cancelled' AND pickup_date < ? AND return_date > ? LIMIT 1`, args: [carId, returnDate, pickupDate] });
  return result.rows[0] || null;
}

async function createBooking(input) {
  const db = await getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await db.execute({ sql: 'INSERT INTO bookings (id, user_id, car_id, pickup_date, return_date, total_days, total_amount, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', args: [id, input.userId, input.carId, input.pickupDate, input.returnDate, input.totalDays, input.totalAmount, input.status || 'confirmed', now, now] });
  return findBookingById(id);
}

async function listBookings({ userId, admin, skip, limit }) {
  const db = await getDb();
  const where = admin ? '' : 'WHERE b.user_id = ?';
  const args = admin ? [limit, skip] : [userId, limit, skip];
  const countArgs = admin ? [] : [userId];
  const [rows, total] = await Promise.all([
    db.execute({ sql: `${select} ${where} ORDER BY b.created_at DESC LIMIT ? OFFSET ?`, args }),
    db.execute({ sql: `SELECT COUNT(*) AS count FROM bookings b ${where}`, args: countArgs })
  ]);
  return { bookings: rows.rows.map(mapBooking), total: Number(total.rows[0].count) };
}

async function updateBookingStatus(id, status) {
  const db = await getDb();
  await db.execute({ sql: 'UPDATE bookings SET status = ?, updated_at = ? WHERE id = ?', args: [status, new Date().toISOString(), id] });
  return findBookingById(id);
}

async function cancelBooking(id) {
  const db = await getDb();
  await db.execute({ sql: 'UPDATE bookings SET status = ?, updated_at = ? WHERE id = ?', args: ['cancelled', new Date().toISOString(), id] });
  return findBookingById(id);
}

async function countBookings() {
  const db = await getDb();
  const result = await db.execute('SELECT COUNT(*) AS count FROM bookings');
  return Number(result.rows[0].count);
}

async function totalCompletedRevenue() {
  const db = await getDb();
  const result = await db.execute("SELECT COALESCE(SUM(total_amount), 0) AS total FROM bookings WHERE status = 'completed'");
  return Number(result.rows[0].total);
}

module.exports = { findBookingById, findOverlappingBooking, createBooking, listBookings, updateBookingStatus, cancelBooking, countBookings, totalCompletedRevenue };
