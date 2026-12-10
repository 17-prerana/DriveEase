require('dotenv').config();
const bcrypt = require('bcryptjs');
const { initializeDatabase, closeDatabase, getDb } = require('./config/db');
const { upsertAdmin } = require('./repositories/userRepository');
const { createCar } = require('./repositories/carRepository');

async function seed() {
  if (!process.env.SEED_ADMIN_PASSWORD) throw new Error('SEED_ADMIN_PASSWORD must be set before seeding');
  await initializeDatabase();
  await upsertAdmin({ email: 'admin@example.com', name: 'System Admin', password: await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD, 10) });
  for (const car of [
    { brand: 'Toyota', model: 'Innova', year: 2023, registrationNumber: 'MH01AB1234', pricePerDay: 2500, fuelType: 'diesel', transmission: 'manual', seats: 7, image: '', availability: true },
    { brand: 'Honda', model: 'City', year: 2022, registrationNumber: 'MH02CD5678', pricePerDay: 1800, fuelType: 'petrol', transmission: 'automatic', seats: 5, image: '', availability: true }
  ]) {
    const existing = await getDb().then((db) => db.execute({ sql: 'SELECT id FROM cars WHERE registration_number = ? LIMIT 1', args: [car.registrationNumber] }));
    if (!existing.rows[0]) await createCar(car);
  }
  console.log('Seed complete. SQLite/libSQL database initialized.');
  await closeDatabase();
}

seed().catch(async (error) => { console.error(error); await closeDatabase(); process.exit(1); });
