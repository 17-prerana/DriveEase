const crypto = require('node:crypto');
const { getDb } = require('../config/db');

function mapCar(row) {
  if (!row) return null;
  return { _id: row.id, id: row.id, brand: row.brand, model: row.model, year: Number(row.year), registrationNumber: row.registration_number, pricePerDay: Number(row.price_per_day), fuelType: row.fuel_type, transmission: row.transmission, seats: Number(row.seats), image: row.image || '', availability: Boolean(row.availability), createdAt: row.created_at, updatedAt: row.updated_at };
}

const columns = 'id, brand, model, year, registration_number, price_per_day, fuel_type, transmission, seats, image, availability, created_at, updated_at';

async function findCarById(id) {
  const db = await getDb();
  const result = await db.execute({ sql: `SELECT ${columns} FROM cars WHERE id = ? LIMIT 1`, args: [id] });
  return mapCar(result.rows[0]);
}

async function listCars({ includeUnavailable, skip, limit }) {
  const db = await getDb();
  const filter = includeUnavailable ? '' : 'WHERE availability = 1';
  const [rows, total] = await Promise.all([
    db.execute({ sql: `SELECT ${columns} FROM cars ${filter} ORDER BY created_at DESC LIMIT ? OFFSET ?`, args: [limit, skip] }),
    db.execute({ sql: `SELECT COUNT(*) AS count FROM cars ${filter}` })
  ]);
  return { cars: rows.rows.map(mapCar), total: Number(total.rows[0].count) };
}

async function createCar(input) {
  const db = await getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await db.execute({ sql: `INSERT INTO cars (${columns}) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, args: [id, input.brand.trim(), input.model.trim(), Number(input.year), input.registrationNumber.trim().toUpperCase(), Number(input.pricePerDay), input.fuelType, input.transmission, Number(input.seats), input.image || '', input.availability === false ? 0 : 1, now, now] });
  return findCarById(id);
}

async function updateCar(id, input) {
  const db = await getDb();
  const fields = { brand: 'brand', model: 'model', year: 'year', registrationNumber: 'registration_number', pricePerDay: 'price_per_day', fuelType: 'fuel_type', transmission: 'transmission', seats: 'seats', image: 'image', availability: 'availability' };
  const updates = [];
  const args = [];
  for (const [key, column] of Object.entries(fields)) {
    if (input[key] === undefined) continue;
    updates.push(`${column} = ?`);
    args.push(key === 'registrationNumber' ? input[key].trim().toUpperCase() : key === 'availability' ? (input[key] ? 1 : 0) : ['year', 'pricePerDay', 'seats'].includes(key) ? Number(input[key]) : input[key]);
  }
  if (updates.length) {
    updates.push('updated_at = ?');
    args.push(new Date().toISOString(), id);
    await db.execute({ sql: `UPDATE cars SET ${updates.join(', ')} WHERE id = ?`, args });
  }
  return findCarById(id);
}

async function deleteCar(id) {
  const db = await getDb();
  const result = await db.execute({ sql: 'DELETE FROM cars WHERE id = ?', args: [id] });
  return result.rowsAffected > 0;
}

async function countCars() {
  const db = await getDb();
  const result = await db.execute('SELECT COUNT(*) AS count FROM cars');
  return Number(result.rows[0].count);
}

async function countAvailableCars() {
  const db = await getDb();
  const result = await db.execute('SELECT COUNT(*) AS count FROM cars WHERE availability = 1');
  return Number(result.rows[0].count);
}

module.exports = { findCarById, listCars, createCar, updateCar, deleteCar, countCars, countAvailableCars };
