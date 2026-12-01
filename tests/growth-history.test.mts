import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readGrowth } from '../lib/growth-history.ts';
test('growth history ignores corrupt and unknown entries and keeps recent records', () => {
  assert.deepEqual(readGrowth('invalid'), []);
  assert.deepEqual(readGrowth(JSON.stringify([{action:'feed',at:123},{action:'unknown',at:1},{action:'bath',at:-1}])), [{action:'feed',at:123}]);
  assert.equal(readGrowth(JSON.stringify(Array.from({length:110},(_,i)=>({action:'pet',at:i+1})))).length,100);
});
