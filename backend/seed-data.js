const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const bcrypt = require('bcryptjs');
const { initializeDatabase, closeDatabase, getDb } = require('./config/db');
const { upsertAdmin } = require('./repositories/userRepository');
const { createCar } = require('./repositories/carRepository');

const sampleCars = [
  { brand: 'Toyota', model: 'Innova', year: 2023, registrationNumber: 'MH01AB1234', pricePerDay: 2500, fuelType: 'diesel', transmission: 'manual', seats: 7, image: '', availability: true },
  { brand: 'Honda', model: 'City', year: 2022, registrationNumber: 'MH02CD5678', pricePerDay: 1800, fuelType: 'petrol', transmission: 'automatic', seats: 5, image: '', availability: true },
  { brand: 'Hyundai', model: 'Creta', year: 2024, registrationNumber: 'MH03EF9012', pricePerDay: 2200, fuelType: 'petrol', transmission: 'automatic', seats: 5, image: '', availability: true },
  { brand: 'Tata', model: 'Nexon EV', year: 2024, registrationNumber: 'MH04GH3456', pricePerDay: 2100, fuelType: 'electric', transmission: 'automatic', seats: 5, image: '', availability: true },
  { brand: 'Maruti Suzuki', model: 'Swift', year: 2023, registrationNumber: 'MH05IJ7890', pricePerDay: 1400, fuelType: 'petrol', transmission: 'manual', seats: 5, image: '', availability: true },
  { brand: 'Mahindra', model: 'XUV700', year: 2024, registrationNumber: 'MH06KL1234', pricePerDay: 3200, fuelType: 'diesel', transmission: 'automatic', seats: 7, image: '', availability: true }
];

async function seedCars() {
  const db = await getDb();
  for (const car of sampleCars) {
    const existing = await db.execute({ sql: 'SELECT id FROM cars WHERE registration_number = ? LIMIT 1', args: [car.registrationNumber] });
    if (!existing.rows[0]) await createCar(car);
  }
}

async function seed() {
  if (!process.env.SEED_ADMIN_PASSWORD) throw new Error('SEED_ADMIN_PASSWORD must be set before seeding');
  await initializeDatabase();
  await upsertAdmin({ email: 'admin@example.com', name: 'System Admin', password: await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD, 10) });
  await seedCars();
  console.log('Seed complete. SQLite database initialized.');
  await closeDatabase();
}

module.exports.seedCars = seedCars;

if (require.main === module) {
  seed().catch(async (error) => { console.error(error); await closeDatabase(); process.exit(1); });
}
