import assert from "node:assert/strict";
import test from "node:test";

import {
  INITIAL_TAMAGOTCHI_STATE,
  petBuddy,
  feedBuddy,
  restoreTamagotchiState,
  getFeedFeedback,
  playBuddy,
  restBuddy,
} from "../lib/tamagotchi.ts";

test("petBuddy increases affection and advances the reaction sequence", () => {
  assert.deepEqual(petBuddy(INITIAL_TAMAGOTCHI_STATE), {
    affection: 88,
    food: 72,
    energy: 64,
    reactionId: 1,
  });
});

test("petBuddy caps affection at 99", () => {
  const state = { affection: 99, food: 72, energy: 64, reactionId: 4 };

  assert.strictEqual(petBuddy(state), state);
});

test("feedBuddy increases fullness while preserving the other stats", () => {
  const state = { ...INITIAL_TAMAGOTCHI_STATE, food: 72 };
  assert.deepEqual(feedBuddy(state), { ...state, food: 82, reactionId: 1 });
});

test("feedBuddy caps fullness at 100", () => {
  const state = { ...INITIAL_TAMAGOTCHI_STATE, food: 98 };
  assert.equal(feedBuddy(state).food, 100);
});

test("saved care stats are restored safely", () => {
  assert.deepEqual(restoreTamagotchiState('{"food":82,"affection":90}'), { food: 82, affection: 90, energy: 64, reactionId: 0 });
  assert.deepEqual(restoreTamagotchiState('{"food":999,"affection":90}'), INITIAL_TAMAGOTCHI_STATE);
  assert.deepEqual(restoreTamagotchiState('invalid'), INITIAL_TAMAGOTCHI_STATE);
});

test("feeding feedback reports the actual increase and a full belly", () => {
  assert.deepEqual(getFeedFeedback(72), { increase: 10, message: "냠냠! +10" });
  assert.deepEqual(getFeedFeedback(98), { increase: 2, message: "냠냠! +2" });
  assert.deepEqual(getFeedFeedback(100), { increase: 0, message: "배불러요!" });
});

test("playing consumes energy and increases affection", () => {
  const next = playBuddy(INITIAL_TAMAGOTCHI_STATE);
  assert.equal(next.energy, 54);
  assert.equal(next.affection, 89);
});

test("playing with insufficient energy leaves stats unchanged", () => {
  const tired = { ...INITIAL_TAMAGOTCHI_STATE, energy: 5 };
  assert.deepEqual(playBuddy(tired), tired);
});

test("rest restores energy without exceeding 100", () => {
  assert.equal(restBuddy(INITIAL_TAMAGOTCHI_STATE).energy, 84);
  assert.equal(restBuddy({ ...INITIAL_TAMAGOTCHI_STATE, energy: 95 }).energy, 100);
});

test("legacy saves acquire default energy while newer saves restore it", () => {
  assert.equal(restoreTamagotchiState('{"food":82,"affection":90}').energy, 64);
  assert.equal(restoreTamagotchiState('{"food":82,"affection":90,"energy":12}').energy, 12);
});
