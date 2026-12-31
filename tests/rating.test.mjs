/* The rev-to-rate rating (design/features/rating.mjs), without a page. */
import test from "node:test";
import assert from "node:assert/strict";
import { createRating, LABELS, WORDS, LOVED } from "../design/features/rating.mjs";

function revFor(rating, seconds) {
  let frame;
  for (let t = 0; t < seconds; t += 1 / 60) frame = rating.tick(1 / 60);
  return frame;
}

test("every level has its words", () => {
  assert.equal(LABELS.length, LOVED + 1);
  assert.equal(WORDS.length, LOVED + 1);
});

test("the longer the throttle is held, the higher the rating, up to loved it", () => {
  const levels = [0.5, 1.5, 2.2, 3, 3.8, 6].map((seconds) => {
    const r = createRating(false);
    assert.equal(r.hold(), true);
    revFor(r, seconds);
    return r.release();
  });
  assert.deepEqual(levels, [1, 2, 3, 4, 5, LOVED]);
});

test("a touch too short to count leaves nothing behind, and the throttle still works", () => {
  const r = createRating(false);
  r.hold(); r.tick(0.02);
  assert.equal(r.release(), 0);
  assert.equal(r.locked(), false);
  assert.equal(r.hold(), true);
});

test("a rating stays as it was given until it is reset", () => {
  const r = createRating(false);
  assert.equal(r.pick(3), 3);
  assert.equal(r.hold(), false, "the throttle is locked");
  assert.equal(revFor(r, 1).level, 3, "the dash keeps showing it");
  r.reset();
  assert.equal(r.level(), 0);
  assert.equal(r.hold(), true);
});

test("every number gives itself", () => {
  for (let n = 1; n <= LOVED; n++) assert.equal(createRating(false).pick(n), n);
});

test("only loved it pulls a wheelie, on its own clock at a low frame rate", () => {
  const five = createRating(false); five.pick(5);
  assert.equal(five.tick(0.016).wheelie, false);
  const loved = createRating(false); loved.pick(LOVED);
  loved.tick(0.4);
  const f = loved.tick(0.4);
  assert.equal(f.wheelie, true);
  assert.ok(Math.abs(f.wt - 0.8) < 1e-9);
});

test("reduced motion: the road stands still, the wheelie is over at once, and the drawing rests", () => {
  const r = createRating(true);
  assert.equal(r.moving(), false);
  r.pick(LOVED);
  const f = r.tick(0.016);
  assert.equal(f.z, 0);
  assert.ok(f.wt > 4);
});
