const test = require('node:test');
const assert = require('node:assert/strict');
const { parsePagination, paginationMeta } = require('../middleware/pagination');

test('pagination applies safe defaults and caps the page size', () => {
  assert.deepEqual(parsePagination({}), { page: 1, limit: 50, skip: 0 });
  assert.deepEqual(parsePagination({ page: '3', limit: '250' }), { page: 3, limit: 100, skip: 200 });
  assert.deepEqual(parsePagination({ page: '-1', limit: '0' }), { page: 1, limit: 50, skip: 0 });
});

test('pagination metadata reports total pages', () => {
  assert.deepEqual(paginationMeta({ page: 2, limit: 10, total: 25 }), { page: 2, limit: 10, total: 25, pages: 3 });
  assert.equal(paginationMeta({ page: 1, limit: 10, total: 0 }).pages, 0);
});
