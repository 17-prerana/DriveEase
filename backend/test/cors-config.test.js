const test = require('node:test');
const assert = require('node:assert/strict');
const { allowedOrigins, corsOriginChecker } = require('../config/cors');

test('CORS configuration parses a comma-separated allowlist', () => {
  assert.deepEqual(allowedOrigins(' https://driveease.example, http://localhost:5173 '), ['https://driveease.example', 'http://localhost:5173']);
});

test('CORS checker allows same-origin requests and configured origins only', () => {
  const checker = corsOriginChecker(['https://driveease.example']);
  assert.doesNotThrow(() => checker(undefined, (error, allowed) => { assert.equal(error, null); assert.equal(allowed, true); }));
  assert.doesNotThrow(() => checker('https://driveease.example', (error, allowed) => { assert.equal(error, null); assert.equal(allowed, true); }));
  assert.doesNotThrow(() => checker('https://attacker.example', (error, allowed) => { assert.equal(error, null); assert.equal(allowed, false); }));
});
