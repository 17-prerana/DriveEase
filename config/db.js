const { createClient } = require('@libsql/client');

let client;
let initialization;

function databaseUrl() {
  const isProduction = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);
  if (isProduction && !process.env.TURSO_DATABASE_URL) throw new Error('TURSO_DATABASE_URL must be set in production');
  return process.env.TURSO_DATABASE_URL || process.env.SQLITE_DATABASE_URL || 'file:./data/driveease.db';
}

function getClient() {
  if (!client) client = createClient({ url: databaseUrl(), authToken: process.env.TURSO_AUTH_TOKEN || undefined });
  return client;
}

async function initializeDatabase() {
  if (!initialization) {
    initialization = (async () => {
      const db = getClient();
      await db.execute('PRAGMA foreign_keys = ON');
      await db.batch([
      `CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')), created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS cars (id TEXT PRIMARY KEY, brand TEXT NOT NULL, model TEXT NOT NULL, year INTEGER NOT NULL, registration_number TEXT NOT NULL UNIQUE, price_per_day REAL NOT NULL, fuel_type TEXT NOT NULL, transmission TEXT NOT NULL, seats INTEGER NOT NULL, image TEXT NOT NULL DEFAULT '', availability INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS bookings (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), car_id TEXT REFERENCES cars(id) ON DELETE SET NULL, pickup_date TEXT NOT NULL, return_date TEXT NOT NULL, total_days INTEGER NOT NULL, total_amount REAL NOT NULL, status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')), created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
      'CREATE INDEX IF NOT EXISTS idx_cars_availability_created ON cars(availability, created_at DESC)',
      'CREATE INDEX IF NOT EXISTS idx_bookings_car_dates ON bookings(car_id, pickup_date, return_date)',
      'CREATE INDEX IF NOT EXISTS idx_bookings_user_created ON bookings(user_id, created_at DESC)',
      'CREATE INDEX IF NOT EXISTS idx_bookings_status_created ON bookings(status, created_at DESC)'
      ], 'write');
      return db;
    })();
  }
  return initialization;
}

async function getDb() { return initializeDatabase(); }

async function closeDatabase() {
  if (client?.close) client.close();
  client = undefined;
  initialization = undefined;
}

module.exports = { getDb, initializeDatabase, closeDatabase, databaseUrl };
