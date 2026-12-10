const test = require('node:test');
const assert = require('node:assert/strict');
const { errorHandler } = require('../middleware/errorMiddleware');

function responseFor(error, environment) {
  const original = process.env.NODE_ENV;
  process.env.NODE_ENV = environment;
  const result = { status: null, body: null };
  const res = { status(code) { result.status = code; return this; }, json(body) { result.body = body; return this; } };
  errorHandler(error, {}, res, () => {});
  if (original === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = original;
  return result;
}

test('production hides unexpected 5xx error details', () => {
  const result = responseFor(new Error('database credentials leaked'), 'production');
  assert.equal(result.status, 500);
  assert.deepEqual(result.body, { success: false, message: 'Internal server error' });
});

test('client errors retain actionable messages in production', () => {
  const error = Object.assign(new Error('Booking state is invalid'), { statusCode: 400 });
  const result = responseFor(error, 'production');
  assert.equal(result.status, 400);
  assert.deepEqual(result.body, { success: false, message: 'Booking state is invalid' });
});
