/* A press on something that can be dragged, until it is a tap or a drag. No
   page and no events in here: it is told where the pointer is and when.
   What may be dragged, and by what, is the stage's to say (stage.mjs): a
   finger on the board swipes from key to key, whatever its angle. */
var SLOP = { mouse: 5, touch: 8 };   // px before a press is more than a tap
var STILL = 70;                      // ms at rest before letting go that leave no speed

export function createDrag() {
  var from = null, dragging = false, trail = [];

  return {
    down: function (x, y, now, touch) { from = { x: x, y: y, at: now, touch: touch }; dragging = false; trail = [{ x: x, y: y, at: now }]; },
    /* gives "start" once, as the drag begins, then "drag"; null while it may still be a tap */
    move: function (x, y, now) {
      if (!from) return null;
      trail.push({ x: x, y: y, at: now });
      while (trail.length > 2 && now - trail[0].at > 90) trail.shift();
      if (dragging) return "drag";
      if (Math.max(Math.abs(x - from.x), Math.abs(y - from.y)) < (from.touch ? SLOP.touch : SLOP.mouse)) return null;
      dragging = true;
      return "start";
    },
    /* let go: the speed the board coasts on at, in px a second, or null if this was no drag */
    up: function (now) {
      var first = trail[0], end = trail[trail.length - 1], live = !!from;
      from = null;
      if (!live || !dragging) return null;
      var took = end.at - first.at;
      if (now - end.at > STILL || took <= 0) return { x: 0, y: 0 };
      return { x: (end.x - first.x) / took * 1000, y: (end.y - first.y) / took * 1000 };
    },
    /* where the press began: the spot the pointer has hold of */
    from: function () { return from; },
    forget: function () { from = null; dragging = false; },
    /* was the last press a drag? The touch that made it is then no swipe, nor a tap */
    dragged: function () { return dragging; }
  };
}
