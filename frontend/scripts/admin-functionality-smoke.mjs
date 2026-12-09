import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(scriptDir, '..');
const projectDir = path.resolve(frontendDir, '..');

function parseEnv(contents) {
  return Object.fromEntries(
    contents
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#') && line.includes('='))
      .map((line) => {
        const index = line.indexOf('=');
        return [line.slice(0, index).trim(), line.slice(index + 1).trim().replace(/^['"]|['"]$/g, '')];
      }),
  );
}

const rootEnv = parseEnv(await fs.readFile(path.join(projectDir, '.env'), 'utf8').catch(() => ''));
const frontendEnv = parseEnv(await fs.readFile(path.join(frontendDir, '.env'), 'utf8').catch(() => ''));
const baseUrl = (process.env.API_BASE_URL || frontendEnv.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api').replace(/\/$/, '');
const adminEmail = process.env.ADMIN_TEST_EMAIL || rootEnv.ADMIN_EMAIL || 'admin@example.com';
const adminPassword = process.env.ADMIN_TEST_PASSWORD || rootEnv.SEED_ADMIN_PASSWORD;

if (!adminPassword) {
  throw new Error('ADMIN_TEST_PASSWORD or SEED_ADMIN_PASSWORD must be configured for the smoke test.');
}

let temporaryCarId = null;
let adminToken;
let passed = 0;
let failed = 0;

function pass(name) {
  passed += 1;
  console.log(`PASS ${name}`);
}

function fail(name, error) {
  failed += 1;
  console.error(`FAIL ${name}: ${error.message}`);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function request(endpoint, options = {}) {
  const response = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(options.headers || {}) },
  });
  const text = await response.text();
  let body = {};
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    body = { raw: text };
  }
  return { response, body };
}

function jsonBody(value) {
  return JSON.stringify(value);
}

async function check(name, callback) {
  try {
    await callback();
    pass(name);
  } catch (error) {
    fail(name, error);
  }
}

const adminHeaders = (token) => ({ Authorization: `Bearer ${token}` });

try {
  let cars = [];
  let bookings = [];

  await check('admin login authenticates an administrator', async () => {
    const { response, body } = await request('/auth/login', {
      method: 'POST',
      body: jsonBody({ email: adminEmail, password: adminPassword }),
    });
    assert(response.status === 200, `expected 200, received ${response.status}`);
    assert(body.user?.role === 'admin', 'login response did not identify an admin user');
    assert(typeof body.token === 'string' && body.token.length > 0, 'login response did not contain a token');
    adminToken = body.token;
  });

  if (!adminToken) throw new Error('Admin login failed; protected checks were not run.');

  await check('admin dashboard returns statistics', async () => {
    const { response, body } = await request('/admin/dashboard', { headers: adminHeaders(adminToken) });
    assert(response.status === 200, `expected 200, received ${response.status}`);
    const dashboard = body.dashboard;
    assert(dashboard && Number.isFinite(dashboard.totalUsers), 'dashboard statistics are missing');
    assert(Number.isFinite(dashboard.totalCars), 'dashboard totalCars is missing');
    assert(Number.isFinite(dashboard.totalBookings), 'dashboard totalBookings is missing');
  });

  await check('admin can list existing cars', async () => {
    const { response, body } = await request('/cars?available=false', { headers: adminHeaders(adminToken) });
    assert(response.status === 200, `expected 200, received ${response.status}`);
    assert(Array.isArray(body.cars), 'cars response is not an array');
    cars = body.cars;
  });

  const registrationNumber = `QA-${Date.now()}`;
  await check('admin can create a temporary car', async () => {
    const { response, body } = await request('/cars', {
      method: 'POST',
      headers: adminHeaders(adminToken),
      body: jsonBody({
        brand: 'DriveEase QA',
        model: 'Temporary Test Car',
        year: 2025,
        registrationNumber,
        pricePerDay: 999,
        fuelType: 'petrol',
        transmission: 'manual',
        seats: 5,
        image: '',
        availability: true,
      }),
    });
    assert(response.status === 201, `expected 201, received ${response.status}`);
    assert(body.car?._id, 'created car ID was missing');
    temporaryCarId = body.car._id;
  });

  if (temporaryCarId) {
    await check('admin can read the temporary car', async () => {
      const { response, body } = await request(`/cars/${temporaryCarId}`, { headers: adminHeaders(adminToken) });
      assert(response.status === 200, `expected 200, received ${response.status}`);
      assert(body.car?._id === temporaryCarId, 'returned car ID did not match the created car');
    });

    await check('admin can edit the temporary car', async () => {
      const { response, body } = await request(`/cars/${temporaryCarId}`, {
        method: 'PUT',
        headers: adminHeaders(adminToken),
        body: jsonBody({ pricePerDay: 1099, model: 'Temporary Test Car Edited' }),
      });
      assert(response.status === 200, `expected 200, received ${response.status}`);
      assert(body.car?.pricePerDay === 1099, 'edited price was not returned');
    });

    await check('admin can change car availability', async () => {
      const { response, body } = await request(`/cars/${temporaryCarId}`, {
        method: 'PUT',
        headers: adminHeaders(adminToken),
        body: jsonBody({ availability: false }),
      });
      assert(response.status === 200, `expected 200, received ${response.status}`);
      assert(body.car?.availability === false, 'availability change was not returned');
    });

    await check('admin can delete only the temporary car', async () => {
      const { response } = await request(`/cars/${temporaryCarId}`, {
        method: 'DELETE',
        headers: adminHeaders(adminToken),
      });
      assert(response.status === 200, `expected 200, received ${response.status}`);
      temporaryCarId = null;
    });
  }

  await check('admin can list existing bookings', async () => {
    const { response, body } = await request('/bookings', { headers: adminHeaders(adminToken) });
    assert(response.status === 200, `expected 200, received ${response.status}`);
    assert(Array.isArray(body.bookings), 'bookings response is not an array');
    bookings = body.bookings;
  });

  if (bookings.length > 0) {
    const bookingId = bookings[0]._id;
    const originalStatus = bookings[0].status;
    await check('admin can read an existing booking', async () => {
      const { response, body } = await request(`/bookings/${bookingId}`, { headers: adminHeaders(adminToken) });
      assert(response.status === 200, `expected 200, received ${response.status}`);
      assert(body.booking?._id === bookingId, 'returned booking ID did not match the requested booking');
    });

    await check('admin status update endpoint accepts the existing booking status', async () => {
      const { response, body } = await request(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: adminHeaders(adminToken),
        body: jsonBody({ status: originalStatus }),
      });
      assert(response.status === 200, `expected 200, received ${response.status}`);
      assert(body.booking?.status === originalStatus, 'booking status response did not match the requested status');
    });
  } else {
    pass('booking detail/status checks skipped safely because no existing bookings were found');
  }

  const sourceChecks = [
    ['admin routes are wired', path.join(frontendDir, 'src', 'App.jsx'), ['/admin', '/admin/cars', '/admin/bookings']],
    ['admin sidebar has direct dashboard navigation', path.join(frontendDir, 'src', 'layouts', 'AdminLayout.jsx'), ['to="/admin"']],
    ['admin cars uses the real cars API', path.join(frontendDir, 'src', 'pages', 'admin', 'AdminCars.jsx'), ['carsApi.list(true)', 'Loading', 'empty-state']],
    ['admin bookings uses the real bookings API', path.join(frontendDir, 'src', 'pages', 'admin', 'AdminBookings.jsx'), ['bookingsApi.all()', 'Loading', 'empty-state']],
  ];
  for (const [name, file, needles] of sourceChecks) {
    await check(name, async () => {
      const source = await fs.readFile(file, 'utf8');
      for (const needle of needles) assert(source.includes(needle), `${needle} was not found`);
    });
  }

  await check('admin dashboard navigation does not use browser back navigation', async () => {
    const source = await fs.readFile(path.join(frontendDir, 'src', 'layouts', 'AdminLayout.jsx'), 'utf8');
    assert(!source.includes('navigate(-1)'), 'navigate(-1) is still present in the admin layout');
  });
} finally {
  if (temporaryCarId) {
    const cleanup = await request(`/cars/${temporaryCarId}`, { method: 'DELETE', headers: adminHeaders(adminToken) }).catch(() => null);
    if (cleanup?.response?.ok) console.log('CLEANUP temporary car removed');
    else console.error('CLEANUP WARNING temporary car could not be removed automatically');
  }
}

console.log(`RESULT ${passed} passed, ${failed} failed`);
if (failed > 0) process.exitCode = 1;
