const test = require('node:test');
const assert = require('node:assert/strict');
const { isDatabaseReady } = require('../config/health');

test('database readiness only reports ready for an established connection', () => {
  assert.equal(isDatabaseReady(0), false);
  assert.equal(isDatabaseReady(1), true);
  assert.equal(isDatabaseReady(2), false);
  assert.equal(isDatabaseReady(3), false);
});
