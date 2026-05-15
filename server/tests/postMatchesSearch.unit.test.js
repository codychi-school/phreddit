const test = require('node:test');
const assert = require('node:assert');
const { postMatchesSearch } = require('../helpers');

test('postMatchesSearch matches keywords in post title', () => {
  const post = { title: 'Hello Phreddit', content: 'Community for posts', commentIDs: [] };
  const comments = {};
  assert.equal(postMatchesSearch(post, ['phreddit'], comments), true);
});

test('postMatchesSearch matches keywords in post content', () => {
  const post = { title: 'Hello', content: 'Search this content', commentIDs: [] };
  const comments = {};
  assert.equal(postMatchesSearch(post, ['search'], comments), true);
});

test('postMatchesSearch matches keywords in nested comment content', () => {
  const post = { title: 'Hello', content: 'No match here', commentIDs: ['c1'] };
  const comments = {
    'c1': { content: 'This comment contains a keyword', commentIDs: [] }
  };
  assert.equal(postMatchesSearch(post, ['keyword'], comments), true);
});

test('postMatchesSearch returns false when term is absent', () => {
  const post = { title: 'Hello', content: 'No match here', commentIDs: ['c1'] };
  const comments = {
    'c1': { content: 'Also nothing', commentIDs: [] }
  };
  assert.equal(postMatchesSearch(post, ['missing'], comments), false);
});