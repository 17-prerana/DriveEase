require('dotenv').config();
const mongoose = require('mongoose');
const Car = require('./models/Car');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

async function seed() {
  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!mongoUri) throw new Error('MONGO_URI or MONGODB_URI must be set');
  if (!adminPassword) throw new Error('SEED_ADMIN_PASSWORD must be set before seeding');
  await mongoose.connect(mongoUri);
  const password = await bcrypt.hash(adminPassword, 10);
  await User.updateOne({ email: 'admin@example.com' }, { $set: { name: 'System Admin', password, role: 'admin' } }, { upsert: true });
  const cars = [
    { brand: 'Toyota', model: 'Innova', year: 2023, registrationNumber: 'MH01AB1234', pricePerDay: 2500, fuelType: 'diesel', transmission: 'manual', seats: 7, image: '', availability: true },
    { brand: 'Honda', model: 'City', year: 2022, registrationNumber: 'MH02CD5678', pricePerDay: 1800, fuelType: 'petrol', transmission: 'automatic', seats: 5, image: '', availability: true }
  ];
  await Car.bulkWrite(cars.map((car) => ({ updateOne: { filter: { registrationNumber: car.registrationNumber }, update: { $set: car }, upsert: true } })));
  console.log('Seed complete. Admin account: admin@example.com (password supplied through SEED_ADMIN_PASSWORD)');
  await mongoose.disconnect();
}
seed().catch((error) => { console.error(error); process.exit(1); });
