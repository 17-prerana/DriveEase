const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');

let database;
let client;
let initialization;

function databasePath() {
  if (process.env.SQLITE_DATABASE_PATH) return path.resolve(process.env.SQLITE_DATABASE_PATH);
  if (process.env.VERCEL === '1' || process.env.VERCEL_ENV) return '/tmp/driveease.db';
  return path.resolve('data/driveease.db');
}

class SQLiteClient {
  constructor(connection) { this.connection = connection; }

  execute(query) {
    const sql = typeof query === 'string' ? query : query.sql;
    const args = typeof query === 'string' ? [] : query.args || [];
    const statement = this.connection.prepare(sql);
    if (statement.reader) return { rows: statement.all(...args), rowsAffected: 0 };
    const result = statement.run(...args);
    return { rows: [], rowsAffected: result.changes };
  }

  batch(statements) {
    const runBatch = this.connection.transaction(() => statements.forEach((statement) => this.execute(statement)));
    runBatch();
  }

  close() { this.connection.close(); }
}

function getClient() {
  if (!client) {
    const filePath = databasePath();
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    database = new Database(filePath);
    database.pragma('foreign_keys = ON');
    client = new SQLiteClient(database);
  }
  return client;
}

async function initializeDatabase() {
  if (!initialization) {
    initialization = (async () => {
      const db = getClient();
      db.batch([
        `CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')), created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
        `CREATE TABLE IF NOT EXISTS cars (id TEXT PRIMARY KEY, brand TEXT NOT NULL, model TEXT NOT NULL, year INTEGER NOT NULL, registration_number TEXT NOT NULL UNIQUE, price_per_day REAL NOT NULL, fuel_type TEXT NOT NULL, transmission TEXT NOT NULL, seats INTEGER NOT NULL, image TEXT NOT NULL DEFAULT '', availability INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
        `CREATE TABLE IF NOT EXISTS bookings (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), car_id TEXT REFERENCES cars(id) ON DELETE SET NULL, pickup_date TEXT NOT NULL, return_date TEXT NOT NULL, total_days INTEGER NOT NULL, total_amount REAL NOT NULL, status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')), created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
        'CREATE INDEX IF NOT EXISTS idx_cars_availability_created ON cars(availability, created_at DESC)',
        'CREATE INDEX IF NOT EXISTS idx_bookings_car_dates ON bookings(car_id, pickup_date, return_date)',
        'CREATE INDEX IF NOT EXISTS idx_bookings_user_created ON bookings(user_id, created_at DESC)',
        'CREATE INDEX IF NOT EXISTS idx_bookings_status_created ON bookings(status, created_at DESC)'
      ]);
      return db;
    })();
  }
  return initialization;
}

async function getDb() { return initializeDatabase(); }

async function closeDatabase() {
  if (client) client.close();
  database = undefined;
  client = undefined;
  initialization = undefined;
}

module.exports = { getDb, initializeDatabase, closeDatabase, databasePath };
