const assert = require('node:assert/strict');

const baseUrl = process.env.SMOKE_BASE_URL || `http://127.0.0.1:${process.env.PORT || 5000}`;
const adminEmail = process.env.SMOKE_ADMIN_EMAIL || 'admin@example.com';
const adminPassword = process.env.SMOKE_ADMIN_PASSWORD || 'Admin@123';

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  });
  let body = null;
  try { body = await response.json(); } catch (_) { /* no JSON body */ }
  return { response, body };
}

async function expect(label, path, options, status) {
  const result = await request(path, options);
  assert.equal(result.response.status, status, `${label}: expected ${status}, got ${result.response.status}: ${JSON.stringify(result.body)}`);
  console.log(`PASS ${label} (${status})`);
  return result.body;
}

function auth(token) { return { Authorization: `Bearer ${token}` }; }
function json(body, headers = {}) { return { method: 'POST', headers, body: JSON.stringify(body) }; }

async function main() {
  const suffix = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const customer = { name: 'Smoke Test Customer', email: `smoke-${suffix}@example.com`, password: 'Smoke@123' };
  const carInput = { brand: 'Smoke', model: 'Test Car', year: 2025, registrationNumber: `SM${suffix}`.slice(0, 16), pricePerDay: 999, fuelType: 'petrol', transmission: 'manual', seats: 5, image: '', availability: true };
  const pickup = new Date(Date.now() + 30 * 86400000); pickup.setUTCHours(0, 0, 0, 0);
  const returned = new Date(pickup.getTime() + 3 * 86400000);
  const dates = { pickupDate: pickup.toISOString().slice(0, 10), returnDate: returned.toISOString().slice(0, 10) };

  await expect('health check', '/api/health', {}, 200);
  const registered = await expect('customer registration', '/api/auth/register', json(customer), 201);
  const customerToken = registered.token;
  assert.ok(customerToken, 'registration should return a token');
  const loggedIn = await expect('customer login', '/api/auth/login', json(customer), 200);
  const loginToken = loggedIn.token;
  await expect('case-insensitive customer login', '/api/auth/login', json({ email: customer.email.toUpperCase(), password: customer.password }), 200);
  await expect('customer profile', '/api/auth/profile', { headers: auth(loginToken) }, 200);
  await expect('reject unauthenticated profile', '/api/auth/profile', {}, 401);
  await expect('reject duplicate registration', '/api/auth/register', json(customer), 409);
  const adminLogin = await expect('admin login', '/api/auth/login', json({ email: adminEmail, password: adminPassword }), 200);
  const adminToken = adminLogin.token;
  assert.equal(adminLogin.user.role, 'admin', 'seeded account should be admin');
  await expect('reject customer car creation', '/api/cars', json(carInput, auth(loginToken)), 403);
  await expect('reject customer dashboard access', '/api/admin/dashboard', { headers: auth(loginToken) }, 403);

  const createdCar = await expect('add car', '/api/cars', json(carInput, auth(adminToken)), 201);
  const carId = createdCar.car._id;
  assert.ok(carId, 'created car should have an id');
  await expect('get all cars', '/api/cars', {}, 200);
  await expect('get car by id', `/api/cars/${carId}`, {}, 200);
  await expect('update car', `/api/cars/${carId}`, { method: 'PUT', headers: { ...auth(adminToken), 'Content-Type': 'application/json' }, body: JSON.stringify({ pricePerDay: 1099 }) }, 200);

  const bookingInput = { car: carId, ...dates };
  const firstBooking = await expect('create booking', '/api/bookings', json(bookingInput, auth(customerToken)), 201);
  const bookingId = firstBooking.booking._id;
  assert.equal(firstBooking.booking.totalDays, 3);
  assert.equal(firstBooking.booking.totalAmount, 3297);
  await expect('reject invalid past booking', '/api/bookings', json({ ...bookingInput, pickupDate: '2020-01-01', returnDate: '2020-01-03' }, auth(customerToken)), 400);
  await expect('reject overlapping booking', '/api/bookings', json(bookingInput, auth(customerToken)), 409);
  await expect('get my bookings', '/api/bookings/my-bookings', { headers: auth(customerToken) }, 200);
  await expect('get all bookings as admin', '/api/bookings', { headers: auth(adminToken) }, 200);
  await expect('get booking by id', `/api/bookings/${bookingId}`, { headers: auth(customerToken) }, 200);
  await expect('cancel booking', `/api/bookings/${bookingId}/cancel`, { method: 'PATCH', headers: auth(customerToken) }, 200);

  const secondBooking = await expect('create booking after cancellation', '/api/bookings', json(bookingInput, auth(customerToken)), 201);
  const secondBookingId = secondBooking.booking._id;
  await expect('reject invalid booking status', `/api/bookings/${secondBookingId}/status`, { method: 'PATCH', headers: { ...auth(adminToken), 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'invalid' }) }, 400);
  await expect('update booking status', `/api/bookings/${secondBookingId}/status`, { method: 'PATCH', headers: { ...auth(adminToken), 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'completed' }) }, 200);
  await expect('reject cancellation of completed booking', `/api/bookings/${secondBookingId}/cancel`, { method: 'PATCH', headers: auth(customerToken) }, 400);
  await expect('admin dashboard', '/api/admin/dashboard', { headers: auth(adminToken) }, 200);
  await expect('delete car', `/api/cars/${carId}`, { method: 'DELETE', headers: auth(adminToken) }, 200);
  console.log('Smoke test completed successfully.');
}

main().catch((error) => { console.error(`FAIL ${error.message}`); process.exitCode = 1; });
