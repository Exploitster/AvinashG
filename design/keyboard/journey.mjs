/* The journey along the keyboard: where each stop is on the scroll, and which
   stop a gesture goes to. Stop 0 is the desk, 1 the top view of the board,
   and 2 onwards the keys, in ORDER. No page, no clock and no events in here:
   it is told the window's height, the scroll and the time, and answers. */
export var GLIDE = 1.15;    // seconds a glide from stop to stop takes
var ZOOM = 1, SEGMENT = 0.85;  // window heights from the desk to the top view, then from key to key
var QUIET = 220;            // ms without a wheel event that end a gesture
var NOTCH = 30, SWIPE = 28; // px of wheel and of finger that make a step

export function createJourney(keys) {
  var height = 1, last = keys + 1;
  var going = -1, lands = 0;
  var sum = 0, at = 0, size = 0, spent = false, finger = null;

  function stopY(s) { return Math.round((s <= 1 ? s * ZOOM : ZOOM + (s - 1) * SEGMENT) * height); }
  function pathAt(y) { var v = y / height; return v <= ZOOM ? v / ZOOM : 1 + (v - ZOOM) / SEGMENT; }

  return {
    last: last,
    setHeight: function (px) { height = px; },
    stopY: stopY,
    pathAt: pathAt,
    /* the key this scroll is at, or -1 between keys and before the first */
    keyAt: function (y) {
      var s = pathAt(y), near = Math.round(s);
      return near >= 2 && Math.abs(s - near) < 0.42 ? Math.min(keys - 1, near - 2) : -1;
    },
    /* one stop on (1) or back (-1). While a step is still gliding, the next
       one counts from where that one is going */
    step: function (dir, y, now) {
      var to;
      if (going >= 0 && now < lands) to = going + dir;
      else {
        var s = pathAt(y), near = Math.round(s);
        to = Math.abs(s - near) < 0.2 ? near + dir : (dir > 0 ? Math.ceil(s) : Math.floor(s));
      }
      going = Math.max(0, Math.min(last, to));
      lands = now + GLIDE * 1000;
      return going;
    },
    /* the scroll went somewhere else: the next step counts from there */
    leave: function () { going = -1; },

    /* One wheel gesture is one stop. A trackpad flick keeps sending wheel
       events for a second or more as it coasts, and a fast mouse wheel sends
       several notches, so after a step the rest of that gesture is spent:
       until the glide has landed and the wheel has been quiet for a moment.
       A coasting flick only ever slows, so a delta that jumps up again after
       the landing is a new gesture. Gives the way to step: 1, -1 or 0. */
    wheel: function (delta, now) {
      var force = Math.abs(delta), quiet = now - at > QUIET;
      if (spent && now > lands && (quiet || (force > 24 && force > size * 1.8))) spent = false;
      if (quiet) sum = 0;
      at = now; size = force;
      if (spent || !delta) return 0;
      sum += delta;
      if (Math.abs(sum) < NOTCH) return 0;
      var dir = sum > 0 ? 1 : -1;
      sum = 0; spent = true;
      return dir;
    },
    /* one finger down at y (null for a pinch), and up again: a swipe is one
       stop too */
    touchStart: function (y) { finger = y; },
    touchEnd: function (y) {
      var moved = finger === null || y === null ? 0 : finger - y;
      finger = null;
      return Math.abs(moved) > SWIPE ? (moved > 0 ? 1 : -1) : 0;
    }
  };
}
