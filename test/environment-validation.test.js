const test = require('node:test');
const assert = require('node:assert/strict');
const { validateEnvironment } = require('../config/env');

test('environment validation requires a JWT secret', () => {
  const original = process.env.JWT_SECRET;
  delete process.env.JWT_SECRET;
  assert.throws(() => validateEnvironment(), /JWT_SECRET/);
  process.env.JWT_SECRET = original;
});

test('environment validation can require the database URI for database processes', () => {
  const originalSecret = process.env.JWT_SECRET;
  const originalMongo = process.env.MONGO_URI;
  process.env.JWT_SECRET = 'test-secret';
  delete process.env.MONGO_URI;
  delete process.env.MONGODB_URI;
  assert.throws(() => validateEnvironment({ requireDatabase: true }), /MONGO_URI/);
  process.env.JWT_SECRET = originalSecret;
  if (originalMongo === undefined) delete process.env.MONGO_URI;
  else process.env.MONGO_URI = originalMongo;
});
