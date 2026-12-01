import { test } from 'node:test';
import assert from 'node:assert/strict';
import { batheBuddy } from '../lib/bath.ts';
import { restoreShop } from '../lib/shop.ts';
import { INITIAL_TAMAGOTCHI_STATE } from '../lib/tamagotchi.ts';

test('bath consumes one soap and raises affection without changing other stats', () => {
  const shop = { ...restoreShop(null), owned: { soap: 2 } };
  const result = batheBuddy(shop, INITIAL_TAMAGOTCHI_STATE);
  assert.equal(result.shop.owned.soap, 1);
  assert.equal(result.buddy.affection, 90);
  assert.equal(result.buddy.food, INITIAL_TAMAGOTCHI_STATE.food);
  assert.equal(result.buddy.energy, INITIAL_TAMAGOTCHI_STATE.energy);
});
test('bath without soap does not change the buddy or inventory', () => {
  const shop = restoreShop(null);
  const result = batheBuddy(shop, INITIAL_TAMAGOTCHI_STATE);
  assert.equal(result.ok, false);
  assert.equal(result.shop, shop);
  assert.equal(result.buddy, INITIAL_TAMAGOTCHI_STATE);
});
test('affection is capped at 99 during a bath', () => {
  const result = batheBuddy({ ...restoreShop(null), owned: { soap: 1 } }, { ...INITIAL_TAMAGOTCHI_STATE, affection: 98 });
  assert.equal(result.buddy.affection, 99);
  assert.equal(result.shop.owned.soap, 0);
});
