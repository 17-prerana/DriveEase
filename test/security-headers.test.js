const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const securityHeaders = require('../middleware/securityHeaders');

test('security headers middleware sets baseline browser protections', async () => {
  const app = express();
  app.disable('x-powered-by');
  app.use(securityHeaders);
  app.get('/health', (req, res) => res.json({ success: true }));
  const server = await new Promise((resolve) => {
    const instance = app.listen(0, '127.0.0.1', () => resolve(instance));
  });
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/health`);
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(response.headers.get('x-frame-options'), 'DENY');
    assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
    assert.equal(response.headers.get('x-powered-by'), null);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
