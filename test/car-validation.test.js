const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { validateCar } = require('../middleware/carValidationMiddleware');

async function request(body, partial = false) {
  const app = express();
  app.use(express.json());
  app.post('/', validateCar({ partial }), (req, res) => res.json({ success: true }));
  const server = await new Promise((resolve) => { const instance = app.listen(0, '127.0.0.1', () => resolve(instance)); });
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return { status: response.status, body: await response.json() };
  } finally { await new Promise((resolve) => server.close(resolve)); }
}

const validCar = { brand: 'Toyota', model: 'Corolla', year: 2024, registrationNumber: 'AB1234', pricePerDay: 100, fuelType: 'petrol', transmission: 'manual', seats: 5, availability: true };

test('car validation accepts a complete valid car', async () => assert.equal((await request(validCar)).status, 200));
test('car validation rejects invalid enum and numeric fields', async () => {
  const result = await request({ ...validCar, fuelType: 'steam', seats: 0 });
  assert.equal(result.status, 400);
  assert.match(result.body.message, /seats/);
});
test('car update validation permits a valid partial payload', async () => assert.equal((await request({ pricePerDay: 250 }, true)).status, 200));
