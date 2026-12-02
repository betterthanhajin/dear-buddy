import assert from "node:assert/strict";
import test from "node:test";

import {
  INITIAL_TAMAGOTCHI_STATE,
  petBuddy,
  getPetFeedback,
  feedBuddy,
  restoreTamagotchiState,
  getFeedFeedback,
  playBuddy,
  restBuddy,
  applyCareDecay,
  getCareStatus,
  interactWithDecor,
  applyCareScreenAction,
} from "../lib/tamagotchi.ts";

test("petBuddy increases affection and advances the reaction sequence", () => {
  assert.deepEqual(petBuddy(INITIAL_TAMAGOTCHI_STATE), {
    affection: 88,
    food: 72,
    energy: 64,
    reactionId: 1,
  });
});

test("pet feedback reflects whether affection can increase", () => {
  assert.equal(getPetFeedback(98), "애정 +1");
  assert.equal(getPetFeedback(99), "사랑이 가득해요!");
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

test("care levels decrease with elapsed whole hours and retain fractional time", () => {
  const result = applyCareDecay(INITIAL_TAMAGOTCHI_STATE, 1_000_000, 1_000_000 + 3.5 * 3_600_000);
  assert.equal(result.state.food, 69);
  assert.equal(result.state.energy, 61);
  assert.equal(result.state.affection, 87);
  assert.equal(result.updatedAt, 1_000_000 + 3 * 3_600_000);
});

test("care levels never fall below 10 and future clocks reset safely", () => {
  const low = { ...INITIAL_TAMAGOTCHI_STATE, food: 12, energy: 11 };
  const result = applyCareDecay(low, 1_000, 1_000 + 8 * 3_600_000);
  assert.equal(result.state.food, 10);
  assert.equal(result.state.energy, 10);
  const future = applyCareDecay(low, 9_000, 1_000);
  assert.deepEqual(future, { state: low, updatedAt: 1_000 });
});

test("a legacy or invalid timestamp starts tracking without retroactive decay", () => {
  for (const timestamp of [undefined, NaN, -1]) {
    const result = applyCareDecay(INITIAL_TAMAGOTCHI_STATE, timestamp, 123_456);
    assert.deepEqual(result, { state: INITIAL_TAMAGOTCHI_STATE, updatedAt: 123_456 });
  }
});

test("care status highlights the most urgent need", () => {
  assert.equal(getCareStatus({ ...INITIAL_TAMAGOTCHI_STATE, food: 20, energy: 50 }), "배가 고파요");
  assert.equal(getCareStatus({ ...INITIAL_TAMAGOTCHI_STATE, food: 25, energy: 15 }), "쉬고 싶어요");
  assert.equal(getCareStatus({ ...INITIAL_TAMAGOTCHI_STATE, affection: 20 }), "관심이 필요해요");
  assert.equal(getCareStatus(INITIAL_TAMAGOTCHI_STATE), "함께 있어서 좋아요");
});

test("wall pictures respond without changing care stats", () => {
  const flower = interactWithDecor(INITIAL_TAMAGOTCHI_STATE, "flower");
  const star = interactWithDecor(INITIAL_TAMAGOTCHI_STATE, "star");
  assert.equal(flower.state, INITIAL_TAMAGOTCHI_STATE);
  assert.equal(star.state, INITIAL_TAMAGOTCHI_STATE);
  assert.notEqual(flower.message, star.message);
});

test("playing with the plush uses the normal play rules", () => {
  const playful = interactWithDecor(INITIAL_TAMAGOTCHI_STATE, "plush");
  assert.equal(playful.state.energy, INITIAL_TAMAGOTCHI_STATE.energy - 10);
  assert.equal(playful.state.affection, INITIAL_TAMAGOTCHI_STATE.affection + 2);
  const tired = { ...INITIAL_TAMAGOTCHI_STATE, energy: 5 };
  const result = interactWithDecor(tired, "plush");
  assert.equal(result.state, tired);
  assert.equal(result.message, "기운이 없어요");
});

test("care screens apply the existing care rules and explain unavailable actions", () => {
  const fed = applyCareScreenAction(INITIAL_TAMAGOTCHI_STATE, "feed");
  assert.equal(fed.state.food, 82);
  assert.equal(fed.message, "냠냠! +10");
  const played = applyCareScreenAction(INITIAL_TAMAGOTCHI_STATE, "play");
  assert.equal(played.state.energy, 54);
  const tired = { ...INITIAL_TAMAGOTCHI_STATE, energy: 5 };
  assert.equal(applyCareScreenAction(tired, "play").message, "기운이 없어요");
  assert.equal(applyCareScreenAction(tired, "rest").state.energy, 25);
  assert.equal(applyCareScreenAction({ ...tired, energy: 100 }, "rest").message, "기운이 가득해요");
});
