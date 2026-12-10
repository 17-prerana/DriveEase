const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { createAuthRateLimiter } = require('../middleware/authRateLimitMiddleware');

async function startTestServer() {
  const app = express();
  app.use(express.json());
  app.post('/api/auth/login', createAuthRateLimiter(), (req, res) => res.json({ success: true, message: 'Login handler reached' }));
  app.post('/api/auth/register', createAuthRateLimiter(), (req, res) => res.status(201).json({ success: true, message: 'Register handler reached' }));
  app.get('/api/health', (req, res) => res.json({ success: true, message: 'API is healthy' }));
  const server = await new Promise((resolve) => {
    const instance = app.listen(0, '127.0.0.1', () => resolve(instance));
  });
  return { server, baseUrl: `http://127.0.0.1:${server.address().port}` };
}

async function closeServer(server) {
  await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
}

test('auth requests below the limit reach both handlers and the next request receives 429', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const login = await fetch(`${baseUrl}/api/auth/login`, { method: 'POST' });
      assert.equal(login.status, 200);
      assert.deepEqual((await login.json()).success, true);

      const register = await fetch(`${baseUrl}/api/auth/register`, { method: 'POST' });
      assert.equal(register.status, 201);
      assert.deepEqual((await register.json()).success, true);
    }

    const loginLimited = await fetch(`${baseUrl}/api/auth/login`, { method: 'POST' });
    assert.equal(loginLimited.status, 429);
    assert.deepEqual(await loginLimited.json(), {
      success: false,
      message: 'Too many authentication attempts. Please try again in 15 minutes.'
    });

    const registerLimited = await fetch(`${baseUrl}/api/auth/register`, { method: 'POST' });
    assert.equal(registerLimited.status, 429);
  } finally {
    await closeServer(server);
  }
});

test('non-auth routes are unaffected by the auth limiter', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    for (let attempt = 0; attempt < 11; attempt += 1) {
      const response = await fetch(`${baseUrl}/api/health`);
      assert.equal(response.status, 200);
      assert.deepEqual((await response.json()).success, true);
    }
  } finally {
    await closeServer(server);
  }
});
