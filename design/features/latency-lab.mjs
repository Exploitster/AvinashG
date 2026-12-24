import { esc, el, reduceMotion } from "../core/dom.mjs";

// Illustrative stage split. Only the 50% end-to-end reduction is a shipped result.
var STAGES = [
  { id: "net", name: "Telephony", base: 8 },
  { id: "vad", name: "VAD + gate", base: 6 },
  { id: "stt", name: "Speech to text", base: 30 },
  { id: "llm", name: "Model", base: 34 },
  { id: "tts", name: "Speech synthesis", base: 18 },
  { id: "out", name: "Playback", base: 4 }
];

var OPTS = [
  { id: "noise", name: "Noise suppression", delta: 7, hits: { vad: 3, stt: 4 }, why: "stops wasted processing on noisy audio" },
  { id: "stream_stt", name: "Streaming transcripts", delta: 13, hits: { stt: 13 }, why: "partial results instead of waiting for the full utterance" },
  { id: "mini", name: "Azure GPT-4.1 Mini", delta: 17, hits: { llm: 17 }, why: "smaller model where the use case allows it" },
  { id: "stream_tts", name: "Streaming synthesis", delta: 13, hits: { tts: 13 }, why: "start speaking before the sentence is finished" }
];

var labState = { noise: false, stream_stt: false, mini: false, stream_tts: false, running: true };

function labTotals() {
  var vals = {};
  var total = 0;
  STAGES.forEach(function (s) { vals[s.id] = s.base; });
  OPTS.forEach(function (o) {
    if (!labState[o.id]) return;
    Object.keys(o.hits).forEach(function (k) { vals[k] -= o.hits[k]; });
  });
  STAGES.forEach(function (s) { total += vals[s.id]; });
  return { vals: vals, total: total };
}

export function labMarkup() {
  var segs = STAGES.map(function (s) {
    return '<div class="seg s-' + s.id + '" data-seg="' + s.id + '" style="flex-grow:' + s.base + '">' +
      '<span>' + esc(s.name) + '</span></div>';
  }).join("");

  var toggles = OPTS.map(function (o) {
    return '<button class="tg" type="button" data-opt="' + o.id + '" aria-pressed="false">' +
      '<span class="led" aria-hidden="true"></span>' +
      '<span><span class="tg-name">' + esc(o.name) + '</span>' +
      '<span class="tg-delta">−' + o.delta + ' units / ' + esc(o.why) + '</span></span>' +
      '</button>';
  }).join("");

  var legend = STAGES.map(function (s) {
    return '<div><i class="s-' + s.id + '"></i>' + esc(s.name) + '</div>';
  }).join("");

  return '<div class="panel lab" id="lab">' +
    '<div class="panel-bar">' +
      '<div class="panel-title">Latency lab</div>' +
      '<div class="panel-note">Illustrative model. The stage split is a demonstration; the 50% end-to-end reduction is the shipped result.</div>' +
    '</div>' +
    '<ol class="lab-how">' +
      '<li><b>What this is</b><span>On a voice AI call, the caller’s words pass through six stages before a reply comes back. Every stage adds to the silence the caller sits through.</span></li>' +
      '<li><b>What you do</b><span>Switch on the four fixes below, one at a time, then press <em>Play a call</em> to hear how long the caller waits.</span></li>' +
      '<li><b>How to read it</b><span>Each bar’s width is that stage’s share of the wait. The total starts at 100 units. The stage split is illustrative; the 50% end-to-end cut is the real result.</span></li>' +
    '</ol>' +
    '<div class="budget" id="budget" role="img" aria-label="Voice pipeline latency budget by stage">' + segs + '</div>' +
    '<div class="track"><div class="packet" id="packet"></div></div>' +
    '<div class="budget-legend">' + legend + '</div>' +
    '<div class="lab-readout">' +
      '<div>' +
        '<div class="readout-big num" id="labTotal">100<span class="unit">units</span></div>' +
        '<div class="readout-label" id="labLabel">Baseline round trip, before any optimization.</div>' +
      '</div>' +
      '<div class="verdict" id="labVerdict">Turn on the four optimizations to see where the 50% came from.</div>' +
    '</div>' +
    '<p class="lab-hint" id="labHint" aria-live="polite"></p>' +
    '<div class="toggles">' + toggles + '</div>' +
    '<div class="call-sim" id="callSim">' +
      '<div class="call-row">' +
        '<button class="hero-act primary call-play" type="button" id="labCall">▶ Play a call</button>' +
        '<div class="call-log" id="callLog" aria-live="polite">No calls yet. Play one at baseline, then again with fixes on.</div>' +
      '</div>' +
      '<div class="call-line" aria-hidden="true">' +
        '<div class="bub caller" id="callAsk">Caller: “Hi, can you check my booking?”</div>' +
        '<div class="call-gap"><div class="call-gap-fill" id="callFill"></div><span id="callWait">silence</span></div>' +
        '<div class="bub ai" id="callReply">AI: “Sure, pulling it up now.”</div>' +
      '</div>' +
    '</div>' +
    '<div class="lab-controls">' +
      '<button class="btn-ghost" type="button" id="labAll">enable all</button>' +
      '<button class="btn-ghost" type="button" id="labReset">reset to baseline</button>' +
      '<button class="btn-ghost" type="button" id="labPause">' + (reduceMotion ? "signal off" : "pause signal") + '</button>' +
    '</div>' +
  '</div>';
}

function labUpdate() {
  var t = labTotals();
  var budget = el("budget");
  if (!budget) return;

  STAGES.forEach(function (s) {
    var node = budget.querySelector('[data-seg="' + s.id + '"]');
    if (node) node.style.flexGrow = Math.max(t.vals[s.id], 0.6);
  });

  var pct = Math.round(100 - t.total);
  el("labTotal").innerHTML = t.total + '<span class="unit">units</span>';

  var label = el("labLabel");
  var verdict = el("labVerdict");
  var allOn = OPTS.every(function (o) { return labState[o.id]; });

  if (pct === 0) {
    label.textContent = "Baseline round trip, before any optimization.";
    verdict.textContent = "Turn on the four optimizations to see where the 50% came from.";
    verdict.classList.remove("hit");
  } else if (allOn) {
    label.textContent = "Every optimization on. This is the shipped configuration.";
    verdict.textContent = "−50% end-to-end. Matches the result shipped on the Chat360 Voice AI platform.";
    verdict.classList.add("hit");
  } else {
    label.textContent = "Round trip with " + OPTS.filter(function (o) { return labState[o.id]; }).length + " of 4 optimizations enabled.";
    verdict.textContent = "−" + pct + "% so far. The remaining wins are in the stages still at full width.";
    verdict.classList.remove("hit");
  }

  var packet = el("packet");
  if (packet) packet.style.setProperty("--dur", (t.total / 100 * 3 + 0.5).toFixed(2) + "s");

  // Point at the biggest fix still off, so there is always a next move.
  var hint = el("labHint");
  if (hint) {
    var left = OPTS.filter(function (o) { return !labState[o.id]; }).sort(function (x, y) { return y.delta - x.delta; });
    hint.innerHTML = left.length
      ? 'Next, try <b>' + esc(left[0].name) + '</b> (' + esc(left[0].why) + '). It takes ' + left[0].delta + ' units off.'
      : 'All four fixes are on. Press <b>Play a call</b> and compare it with the baseline call.';
  }
}

// Highlight the stages a fix shrinks while the visitor is looking at it.
function labPreview(opt, on) {
  var budget = el("budget");
  if (!budget) return;
  Object.keys(opt.hits).forEach(function (k) {
    var seg = budget.querySelector('[data-seg="' + k + '"]');
    if (seg) seg.classList.toggle("aim", on);
  });
}

var callTimer = null;
function labCall() {
  var t = labTotals(), sim = el("callSim"), fill = el("callFill"), wait = el("callWait"), log = el("callLog");
  if (!sim) return;
  clearTimeout(callTimer);
  var ms = reduceMotion ? 0 : Math.round(t.total / 100 * 2600);
  sim.classList.remove("asked", "answered");
  fill.style.transition = "none";
  fill.style.transform = "scaleX(0)";
  void fill.offsetWidth;
  sim.classList.add("asked");
  wait.textContent = "caller waits…";
  callTimer = setTimeout(function () {
    fill.style.transition = "transform " + ms + "ms linear";
    fill.style.transform = "scaleX(" + (t.total / 100).toFixed(3) + ")";
    callTimer = setTimeout(function () {
      sim.classList.add("answered");
      wait.textContent = t.total + " units of silence";
      var on = OPTS.filter(function (o) { return labState[o.id]; }).length;
      labState.calls = (labState.calls || []).concat([t.total]).slice(-4);
      log.textContent = "Calls so far: " + labState.calls.join(" → ") + " units" +
        (on ? " (" + on + " of 4 fixes on)." : " (baseline).");
    }, ms);
  }, reduceMotion ? 0 : 450);
}

export function bindLab() {
  if (!el("lab")) return;
  var lab = el("lab");
  if (!lab) return;

  lab.querySelectorAll("[data-opt]").forEach(function (btn) {
    var opt = OPTS.filter(function (o) { return o.id === btn.getAttribute("data-opt"); })[0];
    ["mouseenter", "focus"].forEach(function (ev) { btn.addEventListener(ev, function () { labPreview(opt, true); }); });
    ["mouseleave", "blur"].forEach(function (ev) { btn.addEventListener(ev, function () { labPreview(opt, false); }); });
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-opt");
      labState[id] = !labState[id];
      btn.setAttribute("aria-pressed", labState[id] ? "true" : "false");
      labUpdate();
    });
  });

  el("labAll").addEventListener("click", function () {
    OPTS.forEach(function (o) { labState[o.id] = true; });
    lab.querySelectorAll("[data-opt]").forEach(function (b) { b.setAttribute("aria-pressed", "true"); });
    labUpdate();
  });

  el("labReset").addEventListener("click", function () {
    OPTS.forEach(function (o) { labState[o.id] = false; });
    lab.querySelectorAll("[data-opt]").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    labUpdate();
  });

  var pauseBtn = el("labPause");
  pauseBtn.addEventListener("click", function () {
    labState.running = !labState.running;
    lab.classList.toggle("paused", !labState.running);
    pauseBtn.textContent = labState.running ? "pause signal" : "resume signal";
  });

  el("labCall").addEventListener("click", labCall);
  if (reduceMotion) lab.classList.add("paused");
  labUpdate();
}
