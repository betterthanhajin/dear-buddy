import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buyItem, claimGift, restoreShop, consumeSnack, setRibbonEquipped } from '../lib/shop.ts';

test('purchase deducts coins, records ownership, and prevents duplicate furniture purchases', () => {
  const bought = buyItem(restoreShop(null), 'cloud-bed');
  assert.equal(bought.state.coins, 2230);
  assert.equal(bought.state.owned['cloud-bed'], 1);
  assert.equal(buyItem(bought.state, 'cloud-bed').state.coins, 2230);
});
test('insufficient funds and unavailable items do not change the balance', () => {
  const poor = { ...restoreShop(null), coins: 0 };
  assert.deepEqual(buyItem(poor, 'ball').state, poor);
});
test('daily gift may only be claimed once per local calendar day', () => {
  const first = claimGift(restoreShop(null), '2026-12-01');
  assert.equal(first.state.owned['fish-snack'], 1);
  assert.deepEqual(claimGift(first.state, '2026-12-01').state, first.state);
  assert.equal(claimGift(first.state, '2026-12-02').state.owned['fish-snack'], 2);
});
test('using a snack requires inventory and does not consume it when full', () => {
  const room = claimGift(restoreShop(null), '2026-12-01').state;
  assert.equal(consumeSnack(room, 100).state.owned['fish-snack'], 1);
  const used = consumeSnack(room, 80);
  assert.equal(used.state.owned['fish-snack'], 0);
  assert.equal(used.food, 100);
});


test('soap can be purchased more than once as a consumable', () => {
  const first = buyItem(restoreShop(null), 'soap').state;
  const second = buyItem(first, 'soap').state;
  assert.equal(second.owned.soap, 2);
  assert.equal(second.coins, 2230);
});


test('ribbon can be bought, equipped, restored and taken off', () => {
  const bought = buyItem(restoreShop(null), 'ribbon').state;
  assert.equal(bought.coins, 2330);
  assert.equal(bought.owned.ribbon, 1);
  const equipped = setRibbonEquipped(bought, true);
  assert.equal(equipped.ribbonEquipped, true);
  assert.equal(restoreShop(JSON.stringify(equipped)).ribbonEquipped, true);
  assert.equal(setRibbonEquipped(equipped, false).ribbonEquipped, false);
});
test('old saves and invalid ownership cannot equip a ribbon', () => {
  assert.equal(restoreShop('{"coins":100,"owned":{},"lastGift":null}').ribbonEquipped, false);
  assert.equal(restoreShop('{"coins":100,"owned":{},"ribbonEquipped":true}').ribbonEquipped, false);
  assert.equal(setRibbonEquipped(restoreShop(null), true).ribbonEquipped, false);
});
