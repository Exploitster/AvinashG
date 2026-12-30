/* What a press on the board turns into: a tap, a drag that moves the view, or
   a swipe, which the journey (journey.mjs) takes as one step. No page and no
   events in here: it is told where the pointer is and when.

   A mouse has its wheel to step with, so any move of it is a drag. A finger
   has both to do: a quick move up or down is a swipe; one that sets off
   sideways, or after a short hold, is a drag, and may then go anywhere. */
var SLOP = { mouse: 5, touch: 8 };   // px before a press is more than a tap
var HOLD = 300;                      // ms after which a finger drags whichever way it goes
var STILL = 70;                      // ms at rest before letting go that leave no speed

export function createDrag() {
  var from = null, kind = null, trail = [];

  return {
    down: function (x, y, now, touch) { from = { x: x, y: y, at: now, touch: touch }; kind = null; trail = [{ x: x, y: y, at: now }]; },
    /* gives "start" once, as the drag begins, then "drag"; "swipe" for the
       journey's gesture; null while it may still be a tap */
    move: function (x, y, now) {
      if (!from) return null;
      trail.push({ x: x, y: y, at: now });
      while (trail.length > 2 && now - trail[0].at > 90) trail.shift();
      if (kind) return kind;
      var dx = Math.abs(x - from.x), dy = Math.abs(y - from.y);
      if (Math.max(dx, dy) < (from.touch ? SLOP.touch : SLOP.mouse)) return null;
      if (from.touch && now - from.at < HOLD && dx < dy * 0.7) { kind = "swipe"; return kind; }
      kind = "drag";
      return "start";
    },
    /* let go: the speed the board coasts on at, in px a second, or null if this was no drag */
    up: function (now) {
      var was = kind, first = trail[0], end = trail[trail.length - 1];
      from = null;
      if (was !== "drag") return null;
      var took = end.at - first.at;
      if (now - end.at > STILL || took <= 0) return { x: 0, y: 0 };
      return { x: (end.x - first.x) / took * 1000, y: (end.y - first.y) / took * 1000 };
    },
    /* where the press began: the spot the pointer has hold of */
    from: function () { return from; },
    forget: function () { from = kind = null; },
    /* was the last press a drag? The touch that made it is then no swipe */
    dragged: function () { return kind === "drag"; }
  };
}
