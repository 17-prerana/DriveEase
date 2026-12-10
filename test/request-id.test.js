const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const requestId = require('../middleware/requestId');

test('request id middleware preserves a supplied id and generates one otherwise', async () => {
  const app = express();
  app.use(requestId);
  app.get('/', (req, res) => res.json({ requestId: req.requestId }));
  const server = await new Promise((resolve) => { const instance = app.listen(0, '127.0.0.1', () => resolve(instance)); });
  try {
    const url = `http://127.0.0.1:${server.address().port}/`;
    const supplied = await fetch(url, { headers: { 'X-Request-ID': 'test-request-123' } });
    assert.equal(supplied.headers.get('x-request-id'), 'test-request-123');
    assert.equal((await supplied.json()).requestId, 'test-request-123');
    const generated = await fetch(url);
    assert.match(generated.headers.get('x-request-id'), /^[0-9a-f-]{36}$/);
  } finally { await new Promise((resolve) => server.close(resolve)); }
});
