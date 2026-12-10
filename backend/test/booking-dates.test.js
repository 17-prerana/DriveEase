const test = require('node:test');
const assert = require('node:assert/strict');
const { validDates } = require('../controllers/bookingDates');

test('booking dates accept date-only ISO values and normalize to local midnight', () => {
  const dates = validDates('2099-01-10', '2099-01-12');
  assert.ok(dates);
  assert.equal(dates.pickup.getHours(), 0);
  assert.equal(dates.returned.getHours(), 0);
});

test('booking dates reject timestamps and invalid ranges', () => {
  assert.equal(validDates('2099-01-10T00:00:00Z', '2099-01-12'), null);
  assert.equal(validDates('2099-01-12', '2099-01-10'), null);
});
