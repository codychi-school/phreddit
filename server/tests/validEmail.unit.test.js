const test = require('node:test');
const assert = require('node:assert');
const { validEmail } = require('../helpers');

test('validEmail returns true for valid email addresses', () => {
  assert.ok(validEmail('user@example.com'));
  assert.ok(validEmail('name.surname@sub.domain.net'));
});

test('validEmail returns false for invalid email addresses', () => {
  assert.ok(!validEmail('user@example'));
  assert.ok(!validEmail('user@.com'));
  assert.ok(!validEmail('user@@example.com'));
  assert.ok(!validEmail('userexample.com'));
});