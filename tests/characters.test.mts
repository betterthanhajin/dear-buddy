import test from 'node:test';
import assert from 'node:assert/strict';
import { readCharacter } from '../lib/characters.ts';

test('restores all selectable friends and rejects malformed character saves', () => {
  for (const character of ['seal', 'rabbit', 'penguin']) {
    assert.equal(readCharacter(JSON.stringify({ character })), character);
  }
  for (const value of [null, '{', '{}', 'null', '{"character":"other"}', '{"character":1}']) {
    assert.equal(readCharacter(value), null);
  }
});
