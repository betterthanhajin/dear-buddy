import { test } from 'node:test';
import assert from 'node:assert/strict';
import { afterPlay, getNeed, readCleanliness } from '../lib/buddy-needs.ts';
test('old or invalid saves start clean and playing reduces cleanliness', () => { assert.equal(readCleanliness(null),100); assert.equal(readCleanliness('bad'),100); assert.equal(afterPlay(10),0); });
test('urgent hunger and tiredness take precedence over bathing', () => { assert.equal(getNeed(20,80,20),'hungry'); assert.equal(getNeed(80,20,20),'sleepy'); assert.equal(getNeed(80,80,50),'dirty'); assert.equal(getNeed(80,80,100),'content'); });
