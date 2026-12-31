/* A press on the board or its Move button (design/keyboard/drag.mjs): a tap or a drag. */
import test from "node:test";
import assert from "node:assert/strict";
import { createDrag } from "../design/keyboard/drag.mjs";

/* steps: [x, y, ms] from the first, which is the press; gives what each move was */
function press(touch, steps, up) {
  const drag = createDrag(), said = [];
  steps.forEach(([x, y, at], i) => { if (i) said.push(drag.move(x, y, at)); else drag.down(x, y, at, touch); });
  return { said, speed: drag.up(up ?? steps[steps.length - 1][2]), dragged: drag.dragged() };
}

test("a press that hardly moves is a tap", () => {
  for (const touch of [true, false]) {
    const r = press(touch, [[100, 100, 0], [102, 103, 60]]);
    assert.deepEqual([r.said, r.speed, r.dragged], [[null], null, false]);
  }
});
test("a mouse drags whichever way it moves", () => {
  assert.deepEqual(press(false, [[100, 100, 0], [100, 110, 16], [100, 140, 32]]).said, ["start", "drag"]);
  assert.deepEqual(press(false, [[100, 100, 0], [80, 100, 16]]).said, ["start"]);
});
test("a finger drags too, once it has gone past its slop, and may go anywhere", () => {
  assert.deepEqual(press(true, [[100, 500, 0], [104, 493, 30], [104, 480, 60], [200, 400, 90]]).said, [null, "start", "drag"]);
});
test("the board coasts at the speed it was let go, and stays put after a rest", () => {
  const steps = [[0, 0, 0], [20, 0, 20], [40, 0, 40], [60, 0, 60]];
  assert.deepEqual(press(false, steps).speed, { x: 1000, y: 0 });
  assert.deepEqual(press(false, steps, 300).speed, { x: 0, y: 0 });
});
test("the next press starts afresh", () => {
  const drag = createDrag();
  drag.down(4, 5, 0, true); drag.move(34, 5, 20);
  assert.deepEqual([drag.from().x, drag.from().y], [4, 5]);
  drag.up(20);
  assert.ok(drag.dragged());
  drag.forget();
  assert.ok(!drag.dragged());
});
