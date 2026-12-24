/* A rating given by revving: how far the throttle was held is the score.
   Holding climbs the revs, letting go locks the peak in; past 5 is "loved
   it", which earns the wheelie. No page and no clock in here: feed it the
   seconds that passed and draw what it returns.

   calm: reduced motion. The road stands still and the wheelie is skipped to
   its end. */
export var LABELS = ["", "1 · Not for me", "2 · Okay", "3 · Good", "4 · Great", "5 · Excellent", "Loved it"];
export var WORDS = ["Idle", "Not for me", "Okay", "Good", "Great", "Excellent", "Loved it"];
export var LOVED = 6;

function levelOf(rev) { return rev < 0.15 ? 0 : Math.min(LOVED, Math.ceil(rev)); }

export function createRating(calm) {
  var rev = 0, peak = 0, holding = false, locked = false, z = 0, t = 0, wheelieAt = 0;

  function loved() { return locked && levelOf(peak) === LOVED; }
  function lock() {
    var level = levelOf(peak);
    if (!level) { peak = 0; return 0; }
    locked = true;
    wheelieAt = calm && level === LOVED ? 9 : 0;
    return level;
  }
  return {
    /* the throttle: hold() is false once a rating is in, release() gives the
       level it locked in, 0 for a touch too short to count */
    hold: function () { if (locked) return false; holding = true; peak = Math.max(peak, rev); return true; },
    release: function () { holding = false; return lock(); },
    holding: function () { return holding; },
    /* the same, by pressing a number from 1 to 6 */
    pick: function (n) { rev = peak = n === LOVED ? 5.6 : n - 0.4; return lock(); },
    locked: function () { return locked; },
    level: function () { return levelOf(peak); },
    reset: function () { rev = peak = wheelieAt = 0; locked = false; },
    /* is there anything left to draw after this frame? */
    moving: function () { return !calm || holding || rev > 0; },
    /* seconds since the last frame in, everything a drawing needs out */
    tick: function (seconds) {
      var dt = Math.min(0.05, seconds);
      t += dt;
      if (holding) { rev = Math.min(6.2, rev + dt * 1.25); peak = Math.max(peak, rev); }
      else if (!locked) rev = Math.max(0, rev - dt * 2.4);
      var wheelie = loved();
      // on its own clock: at a low frame rate, capped steps would slow it many times over
      if (wheelie && !calm) wheelieAt += Math.min(0.5, seconds);
      var shown = locked ? peak : rev;
      if (!calm) z += dt * (0.25 + shown * 0.55 + (wheelie ? Math.min(wheelieAt, 2.5) * 0.8 : 0));
      return { dt: dt, t: t, z: z, rev: shown, level: levelOf(shown), holding: holding, wheelie: wheelie, wt: wheelieAt };
    }
  };
}
