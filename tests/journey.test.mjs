/* The keyboard's journey (design/keyboard/journey.mjs), without a browser:
   where the stops are, and one gesture to one stop. */
import test from "node:test";
import assert from "node:assert/strict";
import { createJourney, GLIDE } from "../design/keyboard/journey.mjs";

const KEYS = 5, AFTER = GLIDE * 1000 + 1;
function at(height = 1000) { const j = createJourney(KEYS); j.setHeight(height); return j; }

test("the stops: the desk, the whole board, then every key, evenly spaced", () => {
  const j = at();
  const ys = Array.from({ length: j.last + 1 }, (_, s) => j.stopY(s));
  assert.equal(j.last, KEYS + 1);
  assert.deepEqual(ys, [0, 1000, 1850, 2700, 3550, 4400, 5250]);
  ys.forEach((y, s) => assert.ok(Math.abs(j.pathAt(y) - s) < 1e-9, "the path is back at the stop it came from"));
});

test("a key has the scroll near its own stop, and none between two or on the desk", () => {
  const j = at();
  assert.equal(j.keyAt(0), -1);
  assert.equal(j.keyAt(1000), -1);
  assert.equal(j.keyAt(j.stopY(2)), 0);
  assert.equal(j.keyAt((j.stopY(2) + j.stopY(3)) / 2), -1);
  assert.equal(j.keyAt(j.stopY(j.last) + 300), KEYS - 1, "a little past the end stays on the last key");
});

test("a step goes to the next stop, from between two to the one that way, and never off the ends", () => {
  const j = at();
  assert.equal(j.step(1, 0, 0), 1);
  j.leave();
  assert.equal(j.step(1, 1400, 0), 2);
  j.leave();
  assert.equal(j.step(-1, 1400, 0), 1);
  j.leave();
  assert.equal(j.step(-1, 0, 0), 0);
  j.leave();
  assert.equal(j.step(1, j.stopY(j.last), 0), j.last);
});

test("a step during a glide counts from where that glide is going", () => {
  const j = at();
  assert.equal(j.step(1, 0, 0), 1);
  assert.equal(j.step(1, 300, 200), 2, "still between the desk and the board");
  assert.equal(j.step(-1, 1000, AFTER + 200), 0, "landed since: from the scroll again");
});

test("a trackpad flick is one step, however long it coasts", () => {
  const j = at();
  const flick = [4, 20, 60, 90, 80, 70, 55, 40, 30, 22, 15, 10, 6, 3, 1];
  let steps = 0;
  for (let i = 0; i < 150; i++) {
    const dir = j.wheel(flick[Math.min(Math.floor(i / 10), flick.length - 1)], i * 16);
    if (dir) { steps++; j.step(dir, 0, i * 16); }
  }
  assert.equal(steps, 1);
});

test("after the glide lands, a new push steps again: after a pause, or harder than the coasting", () => {
  const j = at();
  assert.equal(j.wheel(100, 0), 1); j.step(1, 0, 0);
  assert.equal(j.wheel(100, 300), 0, "still gliding");
  assert.equal(j.wheel(100, AFTER + 300), 1, "quiet since");
  j.step(1, 1000, AFTER + 300);
  for (let t = AFTER + 316; t < 2 * AFTER + 400; t += 100) j.wheel(10, t);
  assert.equal(j.wheel(60, 2 * AFTER + 410), 1, "a delta that jumps up is a new gesture");
});

test("small wheel moves add up to a step, unless they stop in between", () => {
  const j = at();
  assert.deepEqual([j.wheel(12, 0), j.wheel(12, 50), j.wheel(12, 100)], [0, 0, 1]);
  const k = at();
  assert.deepEqual([k.wheel(20, 0), k.wheel(20, 500), k.wheel(-31, 1000)], [0, 0, -1]);
});

test("a swipe is one step; a tap and a pinch are none", () => {
  const j = at();
  j.touchStart(500); assert.equal(j.touchEnd(300), 1);
  j.touchStart(300); assert.equal(j.touchEnd(500), -1);
  j.touchStart(300); assert.equal(j.touchEnd(290), 0);
  j.touchStart(null); assert.equal(j.touchEnd(100), 0);
  assert.equal(j.touchEnd(100), 0, "a finger that never came down");
});
