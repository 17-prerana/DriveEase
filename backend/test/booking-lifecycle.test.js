const test = require('node:test');
const assert = require('node:assert/strict');
const { canTransition } = require('../controllers/bookingLifecycle');

test('booking lifecycle allows the supported forward and cancellation transitions', () => {
  assert.equal(canTransition('pending', 'confirmed'), true);
  assert.equal(canTransition('confirmed', 'completed'), true);
  assert.equal(canTransition('confirmed', 'cancelled'), true);
  assert.equal(canTransition('completed', 'confirmed'), false);
  assert.equal(canTransition('cancelled', 'pending'), false);
});

test('booking lifecycle is idempotent for an already-applied terminal status', () => {
  assert.equal(canTransition('completed', 'completed'), true);
  assert.equal(canTransition('cancelled', 'cancelled'), true);
});
