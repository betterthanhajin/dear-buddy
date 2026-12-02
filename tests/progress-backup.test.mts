import { test } from 'node:test';
import assert from 'node:assert/strict';
import { levelForCare, readCareCount } from '../lib/progress.ts';
import { parseBackup } from '../lib/backup.ts';
test('care count survives old saves and levels rise every ten actions', () => { assert.equal(readCareCount(null, 14),14); assert.equal(levelForCare(9),1); assert.equal(levelForCare(10),2); assert.equal(readCareCount('{"count":-1}',5),5); });
test('backup accepts only versioned known keys', () => { assert.deepEqual(parseBackup('{"version":1,"values":{"dear-buddy.shop.v1":"{}","secret":"no"}}'), {'dear-buddy.shop.v1':'{}'}); assert.throws(()=>parseBackup('{"version":2,"values":{}}')); assert.throws(()=>parseBackup('{"version":1,"values":{"dear-buddy.shop.v1":"bad"}}')); });
