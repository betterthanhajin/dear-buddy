import test from 'node:test';
import assert from 'node:assert/strict';
import { writeStorageTransaction } from '../lib/storage-transaction.ts';

test('restores earlier writes when saving the second related value fails', () => {
  const values = new Map([['care', 'old care'], ['shop', 'old shop']]);
  const storage = { getItem: (key: string) => values.get(key) ?? null, removeItem: (key: string) => { values.delete(key); }, setItem: (key: string, value: string) => { if (key === 'shop') throw new Error('quota'); values.set(key, value); } };
  assert.throws(() => writeStorageTransaction(storage, [['care', 'new care'], ['shop', 'new shop']]));
  assert.equal(values.get('care'), 'old care');
  assert.equal(values.get('shop'), 'old shop');
});

test('removes newly created values if a later write fails', () => {
  const values = new Map<string, string>();
  const storage = { getItem: (key: string) => values.get(key) ?? null, removeItem: (key: string) => { values.delete(key); }, setItem: (key: string, value: string) => { if (key === 'shop') throw new Error('quota'); values.set(key, value); } };
  assert.throws(() => writeStorageTransaction(storage, [['care', 'new care'], ['shop', 'new shop']]));
  assert.equal(values.has('care'), false);
});

test('persists both related values when storage succeeds', () => {
  const values = new Map<string, string>();
  const storage = { getItem: (key: string) => values.get(key) ?? null, removeItem: (key: string) => { values.delete(key); }, setItem: (key: string, value: string) => { values.set(key, value); } };
  writeStorageTransaction(storage, [['care', 'new care'], ['shop', 'new shop']]);
  assert.deepEqual([...values], [['care', 'new care'], ['shop', 'new shop']]);
});
