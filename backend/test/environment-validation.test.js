const test = require('node:test');
const assert = require('node:assert/strict');
const { validateEnvironment } = require('../config/env');

test('environment validation requires a JWT secret', () => {
  const original = process.env.JWT_SECRET;
  delete process.env.JWT_SECRET;
  assert.throws(() => validateEnvironment(), /JWT_SECRET/);
  process.env.JWT_SECRET = original;
});

test('environment validation permits the default local SQLite path', () => {
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-secret';
  assert.doesNotThrow(() => validateEnvironment({ requireDatabase: true }));
  process.env.JWT_SECRET = originalSecret;
});
