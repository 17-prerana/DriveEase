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
  const originalNodeEnv = process.env.NODE_ENV;
  const originalTurso = process.env.TURSO_DATABASE_URL;
  process.env.JWT_SECRET = 'test-secret';
  process.env.NODE_ENV = 'production';
  delete process.env.TURSO_DATABASE_URL;
  assert.throws(() => validateEnvironment({ requireDatabase: true }), /TURSO_DATABASE_URL/);
  process.env.JWT_SECRET = originalSecret;
  if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = originalNodeEnv;
  if (originalTurso === undefined) delete process.env.TURSO_DATABASE_URL;
  else process.env.TURSO_DATABASE_URL = originalTurso;
});
