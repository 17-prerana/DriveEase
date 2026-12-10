const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { errorHandler } = require('../middleware/errorMiddleware');

test('invalid JSON uses the standard API error response', async () => {
  const app = express();
  app.use(express.json());
  app.post('/', (req, res) => res.json({ success: true }));
  app.use(errorHandler);
  const server = await new Promise((resolve) => { const instance = app.listen(0, '127.0.0.1', () => resolve(instance)); });
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{invalid' });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { success: false, message: 'Request body contains invalid JSON' });
  } finally { await new Promise((resolve) => server.close(resolve)); }
});
