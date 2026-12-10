const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { validateRegister, validateLogin } = require('../middleware/authValidationMiddleware');

function request(middleware, body) {
  const app = express();
  app.use(express.json());
  app.post('/', middleware, (req, res) => res.json({ success: true }));
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', async () => {
      const response = await fetch(`http://127.0.0.1:${server.address().port}/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      resolve({ status: response.status, body: await response.json(), server });
    });
  });
}

test('registration validation rejects malformed credentials and accepts a customer payload', async () => {
  const invalid = await request(validateRegister, { name: 'A', email: 'bad', password: 'short', role: 'admin' });
  assert.equal(invalid.status, 400);
  await new Promise((resolve) => invalid.server.close(resolve));
  const valid = await request(validateRegister, { name: 'Customer', email: 'customer@example.com', password: 'secret1', role: 'admin' });
  assert.equal(valid.status, 200);
  await new Promise((resolve) => valid.server.close(resolve));
});

test('login validation requires a valid email and non-empty password', async () => {
  const invalid = await request(validateLogin, { email: 'not-an-email', password: '' });
  assert.equal(invalid.status, 400);
  await new Promise((resolve) => invalid.server.close(resolve));
  const valid = await request(validateLogin, { email: 'customer@example.com', password: 'secret1' });
  assert.equal(valid.status, 200);
  await new Promise((resolve) => valid.server.close(resolve));
});
