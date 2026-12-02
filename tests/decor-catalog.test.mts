import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addItem, moveItem, removeItem, restoreRoom } from '../lib/decor-catalog.ts';

test('placing a rug replaces the previous rug and keeps other furniture', () => {
  const first = addItem(addItem(restoreRoom(null), 'cabinet'), 'rug-pink');
  const next = addItem(first, 'rug-blue');
  assert.ok(next.items.some(item => item.id === 'cabinet'));
  assert.equal(next.items.filter(item => item.id.startsWith('rug-')).length, 1);
  assert.ok(next.items.some(item => item.id === 'rug-blue'));
});
test('room positions stay within the room and survive restoration and removal', () => {
  const room = moveItem(addItem(restoreRoom(null), 'plant'), 'plant', { x: -2, y: 3 });
  assert.deepEqual(room.items.find(item => item.id === 'plant')?.position, { x: 0, y: 1 });
  assert.deepEqual(restoreRoom(JSON.stringify(room)), room);
  assert.equal(removeItem(room, 'plant').items.length, 0);
});
test('invalid saved room data is ignored', () => {
  assert.deepEqual(restoreRoom('{broken'), { items: [] });
  assert.deepEqual(restoreRoom(JSON.stringify({items:[{id:'unknown',position:{x:0,y:0}}]})), { items: [] });
});


test('item center stays inside measured room bounds', async () => {
  const { clampItemCenter } = await import('../lib/decor-catalog.ts');
  assert.deepEqual(clampItemCenter({x: -.2, y: 1.2}, {x: .1, y: .2}), {x: .1, y: .8});
  assert.deepEqual(clampItemCenter({x: .2, y: .8}, {x: .7, y: .8}), {x: .5, y: .5});
});
