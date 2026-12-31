import { PROCESS } from "../content/lab.mjs";
import { secHead } from "./parts.mjs";
import { esc } from "../core/dom.mjs";

export function viewThinking() {
  var steps = PROCESS.map(function (s, i) {
    return '<div class="step rv rv-l" style="--i:' + i + '"><div class="step-n">' + esc(s.n) + '</div>' +
      '<div class="step-name">' + esc(s.name) + '</div>' +
      '<div class="step-d">' + esc(s.d) + '</div></div>';
  }).join("");

  return '<section>' +
    secHead("method", "How I work through a problem", "Seven stages, from discovery to measurement.") +
    '<div data-par="0.05"><div class="steps">' + steps + '</div></div>' +
    '<p class="lede rv" style="margin-top:30px">You can see it most clearly in ' +
      '<a href="#/work/chat360">the Chat360 Voice AI launch</a> and ' +
      '<a href="#/work/cordelia-cruises">the Cordelia app revamp</a>, both 0-to-1 builds that had to move ' +
      'through discovery, prioritization and launch against real time and team constraints.</p>' +
  '</section>';
}
