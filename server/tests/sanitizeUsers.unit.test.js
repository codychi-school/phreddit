const test = require('node:test');
const assert = require('node:assert');
const { sanitizeUsers } = require('../helpers');

test('sanitizeUsers sanitizes an array of users', () => {
  const users = [
    { displayName: 'A', password: 'x' },
    { displayName: 'B', password: 'y' }
  ];
  const safeUsers = sanitizeUsers(users);
  assert.equal(safeUsers.length, 2);
  assert.equal(safeUsers[0].password, undefined);
  assert.equal(safeUsers[1].password, undefined);
  assert.equal(safeUsers[0].displayName, 'A');
  assert.equal(safeUsers[1].displayName, 'B');
});