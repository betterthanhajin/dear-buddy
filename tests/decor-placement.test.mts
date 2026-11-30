import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_DECOR_OFFSETS, moveDecor, restoreDecorOffsets } from "../lib/decor-placement.ts";

test("moving an item stays within the supplied room boundaries", () => {
  assert.deepEqual(moveDecor({ x: 0, y: 0 }, { x: 0.8, y: -0.8 }, { minX: -0.3, maxX: 0.4, minY: -0.2, maxY: 0.5 }), { x: 0.4, y: -0.2 });
});

test("saved decor positions restore independently and malformed data falls back safely", () => {
  const restored = restoreDecorOffsets('{"flower":{"x":0.2,"y":-0.1},"star":{"x":5,"y":0},"shelf":{"x":"bad","y":0}}');
  assert.deepEqual(restored.flower, { x: 0.2, y: -0.1 });
  assert.deepEqual(restored.star, DEFAULT_DECOR_OFFSETS.star);
  assert.deepEqual(restored.shelf, DEFAULT_DECOR_OFFSETS.shelf);
  assert.deepEqual(restoreDecorOffsets("invalid"), DEFAULT_DECOR_OFFSETS);
});
