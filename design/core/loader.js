/* =========================================================
   VOICE-WAVE LOADER - runs before the main script, and alone
   =========================================================
   Self-contained on purpose: it must not depend on anything the main
   script defines. The main script marks itself ready through window.__vload
   and holds the monitor's typing until the loader has cleared. */
(function () {
  var node = document.getElementById("vload");
  var gate = window.__vload = { done: false, cbs: [], skipRequested: false };

  function finish() {
    if (gate.done) return;
    gate.done = true;
    if (node && node.parentNode) node.parentNode.removeChild(node);
    // the visitor starts at the top of the monitor intro, unless they
    // asked to skip it
    if (!gate.skipRequested && /^#?\/?$/.test(location.hash)) window.scrollTo(0, 0);
    release();
    var cbs = gate.cbs;
    gate.cbs = [];
    for (var i = 0; i < cbs.length; i++) {
      try { cbs[i](); } catch (e) { /* one late callback must not stop the rest */ }
    }
  }

  // These controls must work even while the rest of the HTML is arriving.
  function requestSkip(event) {
    event.preventDefault();
    gate.skipRequested = true;
    finish();
    if (gate.skipToContent) gate.skipToContent();
  }
  function openResume(event) {
    event.preventDefault();
    window.open(resume.href, "_blank", "noopener,noreferrer");
    finish();
  }
  if (node) {
    var skip = node.querySelector("#loaderSkip");
    var resume = node.querySelector(".vload-actions a");
    ["pointerdown", "click"].forEach(function (eventName) {
      if (skip) skip.addEventListener(eventName, requestSkip);
      if (resume && eventName === "click") resume.addEventListener(eventName, openResume);
    });
  }

  /* The page must not move behind the loader. Scrolling there used to run
     the monitor intro unseen: three wheel notches spent a third of it, a
     flick all of it, and the visitor landed past it as if the page had
     scrolled itself. So while the loader shows, wheel, touch and scroll
     keys are cancelled, and the first of them dismisses the loader
     instead. A trackpad flick keeps sending wheel events for a second or
     more, so after the loader goes, wheel input stays cancelled until it
     has been quiet for 250 ms: the gesture that dismissed the loader never
     carries on into the intro. The loader's own buttons and links keep
     their keys. */
  var SCROLL_KEYS = { " ": 1, Spacebar: 1, PageDown: 1, PageUp: 1, ArrowDown: 1, ArrowUp: 1, Home: 1, End: 1 };
  var active = { passive: false, capture: true }, lastWheel = 0, holding = false;
  function hold(event) {
    if (event.type === "keydown" && (!SCROLL_KEYS[event.key] || (node && node.contains(event.target)))) return;
    if (event.type === "wheel") lastWheel = Date.now();
    if (event.cancelable) event.preventDefault();
    if (!gate.done) leave();
  }
  function release() {
    if (!holding) return;
    window.removeEventListener("touchmove", hold, active);
    window.removeEventListener("keydown", hold, active);
    (function quiet() {
      var since = Date.now() - lastWheel;
      if (since < 250) { setTimeout(quiet, 250 - since); return; }
      window.removeEventListener("wheel", hold, active);
      holding = false;
    })();
  }
  if (node) {
    holding = true;
    window.addEventListener("wheel", hold, active);
    window.addEventListener("touchmove", hold, active);
    window.addEventListener("keydown", hold, active);
  }

  // data-home: only over the page's front, never over a page linked to
  if (node && node.hasAttribute("data-home") && !/^#?\/?$/.test(location.hash)) { release(); finish(); return; }
  if (!node) { finish(); return; }
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Personal learning and principles already described in About, ten words each.
  var facts = [
    "I learned to see customers through sales, support, and operations.",
    "Running a cafe taught me to connect decisions with consequences.",
    "Voice AI taught me that milliseconds can change customer trust.",
    "Different roles taught me to question my first product instinct.",
    "I study different disciplines to see what one perspective misses.",
    "I reflect on how I think, then question my assumptions.",
    "Curiosity helps me connect customer needs with wider business realities.",
    "I learn from customer conversations, then test ideas through experiments.",
    "Owning operations keeps my product thinking close to everyday realities.",
    "I bring engineering, customers, and business constraints into one conversation.",
    "Being a philomath means following questions beyond one familiar subject.",
    "Being a metacognist means examining how I reach each conclusion.",
    "My internships taught me that teams experience problems very differently.",
    "I connect course learning with decisions I face in practice.",
    "I look beyond features to understand the problem underneath them.",
    "I want decisions to work for customers and internal teams."
  ];
  var personalFactCount = facts.length;
  // Additional combinations keep longer sessions fresh after the personal lines.
  var starts = ["I connect perspectives", "I question assumptions", "I follow curiosity", "I explore possibilities", "I welcome feedback", "I value reflection", "I seek context", "I study patterns"];
  var middles = ["explore customer needs", "consider team constraints", "connect different disciplines", "learn through experiments", "listen before deciding", "test my understanding", "look beyond features", "consider business realities"];
  var endings = ["and reconsider my assumptions.", "and reflect before deciding.", "and keep learning deliberately.", "and question easy answers.", "and learn across disciplines.", "and examine different perspectives.", "and connect the dots.", "and stay open minded."];
  starts.forEach(function (start) {
    middles.forEach(function (middle) {
      endings.forEach(function (end) { facts.push(start + ", " + middle + ", " + end); });
    });
  });
  // A session cookie shares the history across tabs without persisting it
  // into a fresh browser session. Blocked cookies fall back to tab storage.
  var historyKey = "vload-thought-facts-v2", factStore = null, sessionId = "tab";
  var seen = [];
  var elFact = document.getElementById("vloadFact");
  // Returns the index shown, or -1. `held` lists lines other tabs have just
  // claimed, which their writes to storage may not have reached here yet.
  function claimFact(held) {
    if (gate.done || leaving) return -1;
    if (!factStore) {
      try {
        var cookie = document.cookie.match(/(?:^|; )ag_loader_session=([a-z0-9]+)/);
        sessionId = cookie ? cookie[1] : Date.now().toString(36) + Math.random().toString(36).slice(2);
        if (!cookie) document.cookie = "ag_loader_session=" + sessionId + "; Path=/; SameSite=Lax";
        if (document.cookie.indexOf("ag_loader_session=" + sessionId) >= 0) factStore = window.localStorage;
        else { sessionId = "tab"; factStore = window.sessionStorage; }
      } catch (e) { sessionId = "tab"; try { factStore = window.sessionStorage; } catch (ignored) { /* memory-only rotation */ } }
    }
    // Another tab may have shown a line since this loader last rotated.
    try {
      var saved = JSON.parse(factStore.getItem(historyKey));
      if (saved && saved.session === sessionId && Array.isArray(saved.seen)) {
        saved.seen.forEach(function (index) { if (seen.indexOf(index) < 0) seen.push(index); });
      }
    } catch (e) { /* first visit or unavailable browser storage */ }
    (held || []).forEach(function (index) { if (seen.indexOf(index) < 0) seen.push(index); });
    var available = [];
    for (var i = 0; i < personalFactCount; i++) if (seen.indexOf(i) < 0) available.push(i);
    if (!available.length) {
      for (var j = personalFactCount; j < facts.length; j++) if (seen.indexOf(j) < 0) available.push(j);
    }
    // Never wrap back to a quote already displayed in this session.
    if (!available.length) { elFact.textContent = ""; return -1; }
    var index = available[Math.floor(Math.random() * available.length)];
    elFact.textContent = facts[index];
    seen.push(index);
    try { factStore.setItem(historyKey, JSON.stringify({ session: sessionId, seen: seen })); } catch (e) { /* rotation still works in memory */ }
    return index;
  }
  function showFact() {
    var locks = window.navigator.locks, claimed = false;
    function claimOnce(held) {
      if (claimed) return -1;
      claimed = true;
      return claimFact(held);
    }
    if (!locks || !window.isSecureContext) { claimOnce([]); return; }
    // Tabs claim one at a time under a lock, but localStorage reaches other
    // tabs a moment late, so the lock alone still let simultaneous tabs read
    // the same history. Each tab therefore also holds a lock named after its
    // line for a few seconds: the lock manager answers for every tab at
    // once, so the next tab sees the claim even before storage catches up.
    var prefix = historyKey + ":";
    locks.request(historyKey, function () {
      return locks.query().then(function (state) {
        var held = [];
        (state.held || []).forEach(function (lock) {
          var name = lock.name || "";
          if (name.indexOf(prefix) === 0) held.push(+name.slice(prefix.length));
        });
        return held;
      }, function () { return []; }).then(function (held) {
        var index = claimOnce(held);
        if (index < 0) return;
        // Release the outer lock only once this line's lock is held.
        return new Promise(function (granted) {
          locks.request(prefix + index, function () {
            granted();
            return new Promise(function (release) { setTimeout(release, 5000); });
          }).catch(granted);
        });
      });
    }).catch(function () { claimOnce([]); });
  }
  showFact();
  node.classList.add("on", "named");
  // The wave is a CSS animation, so it runs on the compositor and keeps
  // moving while the main thread is busy parsing the rest of the page. A
  // JS loop here stuttered exactly when the page was doing the most work.
  var wave = document.getElementById("vloadWave"), N = 25;
  for (var i = 0; i < N; i++) {
    var bar = document.createElement("i");
    var envelope = 1 - Math.abs(i - 12) / 13;
    bar.style.setProperty("--peak", (0.22 + 0.74 * envelope).toFixed(3));
    bar.style.animationDelay = (-(i * 0.07) - (i % 3) * 0.13).toFixed(2) + "s";
    bar.style.animationDuration = (0.9 + (i % 4) * 0.12).toFixed(2) + "s";
    if (reduced) bar.style.transform = "scaleY(" + (0.12 + 0.65 * envelope) + ")";
    wave.appendChild(bar);
  }
  var leaving = false;
  function leave() {
    if (gate.done || leaving) return;
    leaving = true;
    node.classList.add("out");
    setTimeout(finish, 520);
  }
  if (!reduced) node.classList.add("waving");
  // Long enough to read one line; after that, leave the moment the page is
  // ready instead of waiting out another whole reading window.
  // data-min and data-max set how long it stays, in milliseconds.
  var shownAt = Date.now(), lines = 0;
  var shortest = +node.getAttribute("data-min") || 1600, longest = +node.getAttribute("data-max") || 6500;
  function poll() {
    if (gate.done || leaving) return;
    var held = Date.now() - shownAt;
    if (gate.ready && held >= shortest) { leave(); return; }
    // a new line every few seconds, for as long as the wait lasts
    if (held >= 4200 * (lines + 1)) { lines++; showFact(); }
    setTimeout(poll, 120);
  }
  setTimeout(poll, 400);
  // A broken or stalled page must never trap the visitor behind the loader.
  setTimeout(leave, longest);
  setTimeout(finish, longest + 700);
})();
