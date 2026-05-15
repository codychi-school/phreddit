const test = require('node:test');
const assert = require('node:assert');
const { commentContainsTerm } = require('../helpers');

test('commentContainsTerm finds a root comment term', () => {
  const comments = {
    'c1': { content: 'Hello world', commentIDs: [] }
  };
  assert.equal(commentContainsTerm('c1', ['world'], comments), true);
});

test('commentContainsTerm finds a nested reply term', () => {
  const comments = {
    'c1': { content: 'Hello world', commentIDs: ['c2'] },
    'c2': { content: 'Nested term present', commentIDs: [] }
  };
  assert.equal(commentContainsTerm('c1', ['present'], comments), true);
});

test('commentContainsTerm returns false when no match exists', () => {
  const comments = {
    'c1': { content: 'Hello world', commentIDs: [] }
  };
  assert.equal(commentContainsTerm('c1', ['goodbye'], comments), false);
});