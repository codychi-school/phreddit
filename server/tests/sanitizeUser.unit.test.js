const test = require('node:test');
const assert = require('node:assert');
const { sanitizeUser } = require('../helpers');

test('sanitizeUser removes password field from plain objects', () => {
  const user = { firstName: 'Test', password: 'secret', email: 'test@example.com' };
  const safeUser = sanitizeUser(user);
  assert.equal(safeUser.firstName, 'Test');
  assert.equal(safeUser.email, 'test@example.com');
  assert.equal(safeUser.password, undefined);
});

test('sanitizeUser removes password field from document-like objects', () => {
  const userDoc = {
    firstName: 'Doc',
    password: 'secret',
    toObject() {
      return { firstName: 'Doc', password: 'secret' };
    }
  };
  const safeUser = sanitizeUser(userDoc);
  assert.equal(safeUser.firstName, 'Doc');
  assert.equal(safeUser.password, undefined);
});

test('sanitizeUser returns null for falsy input', () => {
  assert.equal(sanitizeUser(null), null);
  assert.equal(sanitizeUser(undefined), null);
});