import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readDexStatus } from '../lib/dex-profile.ts';

test('도감은 홈의 저장된 상태와 경과 시간을 반영한다', () => {
  const saved = JSON.stringify({ food: 70, affection: 60, energy: 50, lastUpdated: 1_000 });
  const result = readDexStatus(saved, 1_000 + 2 * 3_600_000);
  assert.equal(result.food, 68);
  assert.equal(result.energy, 48);
  assert.equal(result.affection, 60);
});
test('저장된 상태가 없거나 잘못된 데이터라면 기본값을 사용한다', () => {
  assert.deepEqual(readDexStatus('invalid', 10_000), { food: 72, affection: 87, energy: 64, reactionId: 0 });
});
