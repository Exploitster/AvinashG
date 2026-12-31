import { el, reduceMotion } from "../core/dom.mjs";
import { WORDS } from "./rating.mjs";

/* The world: a sunset road seen over the bars. Everything is vector, so it
   stays sharp at any size; the moving parts are a handful of elements that
   rideFrame repositions every frame with transforms. */
export function rideWorldSvg() {
  var far = "M0 300 L0 236 L70 214 L140 232 L220 180 L300 222 L360 196 L450 240 L520 202 L610 176 L690 226 L770 198 L860 238 L930 190 L1010 216 L1090 186 L1200 236 L1200 300 Z";
  var near = "M0 300 L0 268 L90 250 L170 266 L250 240 L340 262 L430 246 L520 270 L600 252 L690 266 L780 238 L880 262 L960 248 L1060 268 L1130 252 L1200 268 L1200 300 Z";
  var dashes = "", posts = "";
  for (var i = 0; i < 12; i++) dashes += '<polygon class="rd" points="0,0 0,0 0,0 0,0"/>';
  for (var j = 0; j < 14; j++) posts += '<g class="rp"><rect x="-3" y="-60" width="6" height="60" rx="2" fill="#d9dfe3"/><rect x="-3" y="-60" width="6" height="12" fill="#f2a33a"/></g>';
  return '<svg class="ride-world" id="rideWorld" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
    '<defs>' +
      '<linearGradient id="rwSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0e1c"/><stop offset=".45" stop-color="#2a2140"/><stop offset=".8" stop-color="#b8584a"/><stop offset="1" stop-color="#f0a35a"/></linearGradient>' +
      '<radialGradient id="rwSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff2c8"/><stop offset=".35" stop-color="#ffc06a"/><stop offset="1" stop-color="#ff9a4a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="rwGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1418"/><stop offset="1" stop-color="#07080a"/></linearGradient>' +
      '<linearGradient id="rwRoad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2a30"/><stop offset="1" stop-color="#15161a"/></linearGradient>' +
    '</defs>' +
    '<rect width="1200" height="300" fill="url(#rwSky)"/>' +
    '<circle cx="600" cy="292" r="120" fill="url(#rwSun)"/>' +
    '<g id="rwFar" fill="#3b2c47"><path d="' + far + '"/><path transform="translate(1200 0)" d="' + far + '"/></g>' +
    '<g id="rwNear" fill="#1d1724"><path d="' + near + '"/><path transform="translate(1200 0)" d="' + near + '"/></g>' +
    '<rect y="300" width="1200" height="220" fill="url(#rwGround)"/>' +
    '<polygon points="588,300 612,300 1160,520 40,520" fill="url(#rwRoad)"/>' +
    '<polygon points="589,300 592,300 92,520 62,520" fill="#e9e4da" opacity=".7"/>' +
    '<polygon points="608,300 611,300 1138,520 1108,520" fill="#e9e4da" opacity=".7"/>' +
    '<g id="rwDashes" fill="#f3efe6">' + dashes + '</g>' +
    '<g id="rwPosts">' + posts + '</g>' +
  '</svg>';
}

/* Fallback for reduced motion or no WebGL (the ride is drawn in 3D).
   The cockpit of a sport bike, from the rider's seat: smoked screen, a
   colour dash with the rev scale that doubles as the rating scale, clip-on
   bars and the tank. */
export function rideCockpitSvg() {
  var segs = "";
  for (var i = 0; i < 6; i++) {
    var x = 492 + i * 37;
    segs += '<rect class="rc-seg' + (i === 5 ? " red" : "") + '" data-n="' + (i + 1) + '" x="' + x + '" y="272" width="33" height="16" rx="3"/>' +
      '<text class="rc-tick" x="' + (x + 16.5) + '" y="304">' + (i < 5 ? i + 1 : "MAX") + '</text>';
  }
  return '<svg class="ride-cockpit" id="rideCockpit" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">' +
    '<defs>' +
      '<linearGradient id="rcScreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fb6c8" stop-opacity=".08"/><stop offset="1" stop-color="#0b1015" stop-opacity=".72"/></linearGradient>' +
      '<linearGradient id="rcRed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffa04a"/><stop offset=".5" stop-color="#ff6a00"/><stop offset="1" stop-color="#7a3000"/></linearGradient>' +
      '<linearGradient id="rcTank" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a2a"/><stop offset=".55" stop-color="#c85400"/><stop offset="1" stop-color="#4a1c00"/></linearGradient>' +
      '<linearGradient id="rcMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6c737a"/><stop offset=".5" stop-color="#2a2f34"/><stop offset="1" stop-color="#121518"/></linearGradient>' +
      '<linearGradient id="rcGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#11161b"/><stop offset="1" stop-color="#05070a"/></linearGradient>' +
      '<linearGradient id="rcGrip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3d42"/><stop offset=".5" stop-color="#16181b"/><stop offset="1" stop-color="#050607"/></linearGradient>' +
    '</defs>' +
    '<g class="rc-body">' +
      // fairing flanks and the smoked screen
      '<path d="M300 520 C330 410 380 330 452 268 L470 300 C430 360 410 430 404 520 Z" fill="url(#rcRed)"/>' +
      '<path d="M900 520 C870 410 820 330 748 268 L730 300 C770 360 790 430 796 520 Z" fill="url(#rcRed)"/>' +
      '<path d="M452 268 C500 170 560 128 600 124 C640 128 700 170 748 268 C700 250 650 244 600 244 C550 244 500 250 452 268 Z" fill="url(#rcScreen)" stroke="#1b2128" stroke-width="3"/>' +
      '<path d="M486 238 C520 182 560 152 590 144" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="4" stroke-linecap="round"/>' +
      // mirrors on the fairing
      '<path d="M392 262 C364 250 336 252 322 266 C318 284 342 292 380 286 Z" fill="#0d1013" stroke="#3a4148" stroke-width="2"/>' +
      '<path d="M808 262 C836 250 864 252 878 266 C882 284 858 292 820 286 Z" fill="#0d1013" stroke="#3a4148" stroke-width="2"/>' +
      // the dash
      '<rect x="474" y="238" width="252" height="132" rx="18" fill="#0a0c0e" stroke="url(#rcMetal)" stroke-width="5"/>' +
      '<rect x="484" y="248" width="232" height="112" rx="12" fill="url(#rcGlass)"/>' +
      '<text class="rc-cap" x="492" y="264">RPM · YOUR RATING</text>' +
      segs +
      '<text class="rc-big" id="rcBig" x="600" y="346">–</text>' +
      '<text class="rc-word" id="rcWord" x="708" y="346">IDLE</text>' +
      '<text class="rc-gear" id="rcGear" x="496" y="346">N</text>' +
      // top yoke and clip-on bars
      '<path d="M486 376 L714 376 L700 418 L500 418 Z" fill="url(#rcMetal)"/>' +
      '<circle cx="524" cy="396" r="7" fill="#9aa3ab"/><circle cx="676" cy="396" r="7" fill="#9aa3ab"/>' +
      '<path d="M500 392 L330 432 L326 446 L506 410 Z" fill="#202429"/>' +
      '<path d="M700 392 L870 432 L874 446 L694 410 Z" fill="#202429"/>' +
      '<g class="rc-lever"><path d="M346 420 C310 404 270 404 236 414" fill="none" stroke="#b9c0c6" stroke-width="7" stroke-linecap="round"/></g>' +
      '<g class="rc-lever"><path d="M854 420 C890 404 930 404 964 414" fill="none" stroke="#b9c0c6" stroke-width="7" stroke-linecap="round"/></g>' +
      '<rect x="322" y="420" width="44" height="36" rx="8" transform="rotate(-13 344 438)" fill="#14171a" stroke="#2c3238"/>' +
      '<rect x="834" y="420" width="44" height="36" rx="8" transform="rotate(13 856 438)" fill="#14171a" stroke="#2c3238"/>' +
      '<g transform="rotate(-13 280 452)"><rect x="232" y="436" width="96" height="34" rx="16" fill="url(#rcGrip)"/>' +
        '<path d="M246 440 V466 M258 440 V466 M270 440 V466 M282 440 V466 M294 440 V466 M306 440 V466" stroke="#000" stroke-opacity=".5" stroke-width="3"/></g>' +
      '<g transform="rotate(13 920 452)"><g class="rc-throttle" id="rcThrottle"><rect x="872" y="436" width="96" height="34" rx="16" fill="url(#rcGrip)"/>' +
        '<path d="M886 440 V466 M898 440 V466 M910 440 V466 M922 440 V466 M934 440 V466 M946 440 V466" stroke="#000" stroke-opacity=".5" stroke-width="3"/>' +
        '<rect class="rc-glow" x="872" y="436" width="96" height="34" rx="16" fill="none" stroke="#79B397" stroke-width="4"/></g></g>' +
      // the tank
      '<path d="M430 520 C440 470 500 432 600 428 C700 432 760 470 770 520 Z" fill="url(#rcTank)"/>' +
      '<path d="M584 430 L616 430 L626 520 L574 520 Z" fill="#f4efe6" opacity=".9"/>' +
      '<ellipse cx="600" cy="470" rx="34" ry="14" fill="#2a2f34" stroke="#9aa3ab" stroke-width="3"/>' +
      '<path d="M470 488 C510 456 560 444 590 442" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="5" stroke-linecap="round"/>' +
    '</g>' +
  '</svg>';
}

/* The superbike in profile, rider tucked in, for the "loved it" wheelie.
   Wheels are separate groups so they can spin; the whole bike pivots on
   the rear tyre's contact patch. */
// one wheel: tyre, rim, five split spokes, and a disc (front) or sprocket (rear)
function rideWheel(cx, front) {
  var cy = 440, spokes = "";
  for (var i = 0; i < 5; i++) {
    spokes += '<path transform="rotate(' + (i * 72) + ' ' + cx + ' ' + cy + ')" d="M' + (cx - 4) + ' ' + (cy - 14) + ' L' + (cx - 8) + ' ' + (cy - 60) + ' L' + (cx - 1) + ' ' + (cy - 63) + ' L' + (cx + 1) + ' ' + (cy - 63) + ' L' + (cx + 8) + ' ' + (cy - 60) + ' L' + (cx + 4) + ' ' + (cy - 14) + ' Z" fill="url(#rbAlloy)"/>';
  }
  var c = ' cx="' + cx + '" cy="' + cy + '"';
  return '<g class="rb-wheel">' +
    '<circle' + c + ' r="90" fill="#08090b"/>' +
    '<circle' + c + ' r="84" fill="none" stroke="#1c1f23" stroke-width="5"/>' +
    '<circle' + c + ' r="88" fill="none" stroke="#2e3338" stroke-width="1.5"/>' +
    '<circle' + c + ' r="68" fill="#0f1114" stroke="#e05a00" stroke-width="4"/>' +
    '<g class="rb-spin">' +
      (front
        ? '<circle' + c + ' r="50" fill="none" stroke="url(#rbDisc)" stroke-width="12"/><circle' + c + ' r="50" fill="none" stroke="#0f1114" stroke-width="3" stroke-dasharray="3 7"/>'
        : '<circle' + c + ' r="36" fill="none" stroke="#9aa3ab" stroke-width="6" stroke-dasharray="4 3"/>') +
      spokes +
    '</g>' +
    '<circle' + c + ' r="15" fill="#22262a" stroke="#c8ced3" stroke-width="3"/>' +
    '<circle' + c + ' r="5" fill="#c8ced3"/>' +
  '</g>';
}
// the superbike in profile, drawn in a 1000 x 560 box with the road at y 528;
// rbFit scales it so the whole bike stays in frame at the top of the wheelie
export function rideBikeSvg() {
  return '<svg class="ride-bike" id="rideBike" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">' +
    '<defs>' +
      '<linearGradient id="rbBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa04a"/><stop offset=".45" stop-color="#ff6a00"/><stop offset="1" stop-color="#7a3000"/></linearGradient>' +
      '<linearGradient id="rbBodyHi" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="rbAlloy" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#262b30"/><stop offset=".5" stop-color="#9aa3ab"/><stop offset="1" stop-color="#262b30"/></linearGradient>' +
      '<linearGradient id="rbDisc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3e7ea"/><stop offset="1" stop-color="#6d767e"/></linearGradient>' +
      '<linearGradient id="rbTi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2e6ea"/><stop offset=".45" stop-color="#8a939b"/><stop offset="1" stop-color="#3a4046"/></linearGradient>' +
      '<linearGradient id="rbGold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6420"/><stop offset=".5" stop-color="#f6cf6a"/><stop offset="1" stop-color="#8a6420"/></linearGradient>' +
      '<linearGradient id="rbEngine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3036"/><stop offset="1" stop-color="#0d0f12"/></linearGradient>' +
      '<linearGradient id="rbScreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fd0e0" stop-opacity=".75"/><stop offset="1" stop-color="#1b2a33" stop-opacity=".9"/></linearGradient>' +
      '<linearGradient id="rbVisor" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fe0c2"/><stop offset="1" stop-color="#1d3b48"/></linearGradient>' +
      '<linearGradient id="rbLeather" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#363b42"/><stop offset="1" stop-color="#0c0d10"/></linearGradient>' +
      '<radialGradient id="rbLamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe8"/><stop offset="1" stop-color="#ffd27a"/></radialGradient>' +
    '</defs>' +
    '<g class="rb-lines" id="rbLines" stroke="#f3efe6" stroke-linecap="round">' +
      '<path d="M-260 300 H40" stroke-width="5"/><path d="M-200 380 H120" stroke-width="3"/><path d="M-320 240 H-20" stroke-width="3"/><path d="M-240 470 H60" stroke-width="4"/>' +
    '</g>' +
    '<ellipse class="rb-shadow" id="rbShadow" cx="505" cy="541" rx="330" ry="12" fill="#000" opacity=".5"/>' +
    '<g id="rbFit" transform="translate(78 108) scale(.8)">' +
    '<g id="rbBike">' +
      // rear: swingarm, chain, sprocket side
      '<path d="M244 428 L476 384 C486 382 494 390 492 400 L488 414 L256 456 Z" fill="url(#rbAlloy)"/>' +
      '<path d="M250 404 L478 372 M252 476 L480 418" stroke="#4a535c" stroke-width="3"/>' +
      rideWheel(250, false) +
      // underslung exhaust and headers
      '<path d="M676 352 C700 420 660 470 590 478 L470 482 C450 482 444 466 458 458 L590 448 C630 444 648 410 640 360 Z" fill="url(#rbTi)"/>' +
      '<path d="M340 330 L470 372 L462 398 L334 360 Z" fill="url(#rbTi)"/>' +
      '<path d="M330 326 C318 330 314 348 322 362 L338 362 C332 350 334 336 344 330 Z" fill="#1a1d20" stroke="#9aa3ab" stroke-width="2"/>' +
      // engine block and frame spar
      '<path d="M452 322 L640 300 L664 372 L640 450 L486 456 L452 410 Z" fill="url(#rbEngine)"/>' +
      '<path d="M474 340 L630 322 M474 358 L636 340 M474 376 L640 358 M474 394 L640 378" stroke="#3e464e" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="540" cy="424" r="22" fill="#262b30" stroke="#9aa3ab" stroke-width="4"/>' +
      '<path d="M470 300 L690 248 L702 276 L486 330 Z" fill="#3a4148"/>' +
      // front: fork, wheel, fender, caliper
      '<path d="M690 226 L716 220 L770 440 L748 446 Z" fill="url(#rbGold)"/>' +
      '<path d="M718 316 L740 310 L772 440 L752 446 Z" fill="#23272b"/>' +
      rideWheel(760, true) +
      '<path d="M700 372 C716 330 780 316 826 342 L818 356 C778 336 730 346 714 380 Z" fill="url(#rbBody)"/>' +
      '<path d="M722 398 C724 384 736 376 748 378 L756 404 L734 414 Z" fill="url(#rbGold)"/>' +
      // subframe, undertail and rear hugger
      '<path d="M226 250 L430 300 L470 330 L420 340 L300 300 Z" fill="#15171a"/>' +
      '<path d="M196 380 C210 342 250 326 300 334 L296 348 C256 344 226 356 212 384 Z" fill="#15171a"/>' +
      // bodywork: tail, seat, tank, nose and belly pan as one sleek shell
      '<path d="M196 226 C250 222 330 236 400 246 L560 250 C590 222 650 210 700 214 L760 230 C810 246 850 268 884 300 C890 306 886 314 878 314 L840 316 C800 320 768 340 750 372 L716 420 C700 446 680 458 650 462 L520 470 C500 470 492 456 504 444 L560 400 C600 360 600 330 560 316 L420 300 C340 290 270 270 210 246 C196 240 190 230 196 226 Z" fill="url(#rbBody)"/>' +
      // tank highlight, seat, tail light, side vent
      '<path d="M570 246 C600 224 650 216 696 220 L700 232 C656 230 612 238 584 256 Z" fill="url(#rbBodyHi)"/>' +
      '<path d="M392 244 L556 250 C548 262 530 266 510 266 L404 262 Z" fill="#121316"/>' +
      '<path d="M196 226 L214 228 L212 240 L198 236 Z" fill="#ff3b30"/>' +
      '<path d="M640 330 L710 300 L724 316 L656 350 Z" fill="#111215" opacity=".85"/>' +
      '<path d="M660 340 L700 322 M664 352 L706 332" stroke="#e05a00" stroke-width="3"/>' +
      // livery: a white stripe running nose to tail, and the race number
      '<path d="M232 240 C320 262 420 280 540 294 C620 300 720 290 860 296" fill="none" stroke="#f4efe6" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M520 470 L650 462 C668 460 680 452 690 440 L540 448 Z" fill="#111215"/>' +
      '<text x="772" y="330" class="rb-num" transform="rotate(-8 772 330)">AG</text>' +
      // headlight and windscreen
      '<path d="M838 286 L880 300 L872 310 L832 304 Z" fill="url(#rbLamp)"/>' +
      '<path d="M716 218 C744 196 776 186 806 190 L812 200 C790 214 772 236 760 230 Z" fill="url(#rbScreen)"/>' +
      '<path d="M728 214 C752 200 774 194 796 194" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>' +
      // rider, tucked behind the screen
      '<g class="rb-rider">' +
        '<path d="M444 246 C470 196 560 164 650 158 C690 156 716 170 722 190 L700 206 C660 196 590 206 540 232 L470 262 Z" fill="url(#rbLeather)"/>' +
        '<path d="M462 238 C500 196 570 176 648 170" fill="none" stroke="#79B397" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M650 186 L728 230 L718 244 L640 204 Z" fill="url(#rbLeather)"/>' +
        '<path d="M716 228 L740 236 L734 250 L712 244 Z" fill="#0c0d10"/>' +
        '<path d="M460 250 C510 248 570 262 616 300 L600 318 C560 290 520 280 474 282 Z" fill="url(#rbLeather)"/>' +
        '<path d="M600 300 L618 302 L560 356 L540 350 Z" fill="url(#rbLeather)"/>' +
        '<path d="M532 346 L566 352 L570 366 L524 364 Z" fill="#0c0d10"/>' +
        '<ellipse cx="702" cy="160" rx="44" ry="38" fill="#f4efe6"/>' +
        '<path d="M660 150 C668 124 706 114 734 132 L744 150 C716 142 690 144 662 160 Z" fill="#e05a00"/>' +
        '<path d="M704 152 C722 144 742 148 746 164 L742 180 C726 176 712 174 700 176 Z" fill="url(#rbVisor)"/>' +
        '<path d="M664 172 C680 186 704 194 730 194" fill="none" stroke="#0c0d10" stroke-width="4" opacity=".4"/>' +
      '</g>' +
    '</g>' +
    '</g>' +
  '</svg>';
}

var found = null, spin = 0;
function parts() {
  if (found && found.world.isConnected) return found;
  var st = el("rideStage");
  found = {
    world: el("rideWorld"), far: el("rwFar"), near: el("rwNear"),
    dashes: st.querySelectorAll("#rwDashes .rd"), posts: st.querySelectorAll("#rwPosts .rp"),
    cockpit: el("rideCockpit"), body: st.querySelector(".rc-body"), throttle: el("rcThrottle"),
    segs: st.querySelectorAll(".rc-seg"), big: el("rcBig"), word: el("rcWord"), gear: el("rcGear"),
    bike: el("rideBike"), bikeG: el("rbBike"), wheels: st.querySelectorAll(".rb-spin"), lines: el("rbLines"), shadow: el("rbShadow"),
    level: el("rideLevel")
  };
  return found;
}

function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function outCubic(t) { return 1 - Math.pow(1 - t, 3); }
function inCubic(t) { return t * t * t; }
function outBack(t) { var c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
function inOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

function draw(f) {
  var E = parts(), shown = f.rev, wheelie = f.wheelie, lvl = f.level;
  // parallax hills, looped
  E.far.setAttribute("transform", "translate(" + (-(f.z * 40) % 1200).toFixed(1) + " 0)");
  E.near.setAttribute("transform", "translate(" + (-(f.z * 110) % 1200).toFixed(1) + " 0)");
  // the road streams towards the rider: one perspective rule for all of it
  function at(far) { var t = Math.pow(far, 2.1); return { y: 300 + 220 * t, half: 12 + 548 * t, t: t }; }
  for (var i = 0; i < E.dashes.length; i++) {
    var along = (i / E.dashes.length + f.z * 0.6) % 1, a = at(along), b = at(Math.min(1, along + 0.045));
    var w0 = 1 + 9 * a.t, w1 = 1 + 9 * b.t;
    E.dashes[i].setAttribute("points", (600 - w0) + "," + a.y.toFixed(1) + " " + (600 + w0) + "," + a.y.toFixed(1) + " " + (600 + w1) + "," + b.y.toFixed(1) + " " + (600 - w1) + "," + b.y.toFixed(1));
    E.dashes[i].setAttribute("opacity", (0.2 + 0.8 * along).toFixed(2));
  }
  for (var j = 0; j < E.posts.length; j++) {
    var side = j % 2 ? 1 : -1, q = (Math.floor(j / 2) / (E.posts.length / 2) + f.z * 0.45) % 1, p = at(q);
    var x = 600 + side * (p.half + 30 + 120 * p.t), s = 0.08 + 1.5 * p.t;
    E.posts[j].setAttribute("transform", "translate(" + x.toFixed(1) + " " + p.y.toFixed(1) + ") scale(" + s.toFixed(3) + ")");
    E.posts[j].setAttribute("opacity", (0.15 + 0.85 * q).toFixed(2));
  }
  // the dash: rev segments double as the rating scale
  for (var k = 0; k < E.segs.length; k++) E.segs[k].classList.toggle("on", shown > k + 0.15);
  E.big.textContent = lvl === 0 ? "–" : lvl > 5 ? "MAX" : String(lvl);
  E.word.textContent = WORDS[lvl].toUpperCase();
  E.gear.textContent = lvl === 0 ? "N" : String(Math.min(6, lvl));
  // engine vibration grows with revs; smooth sine, not random jitter
  var vib = reduceMotion ? 0 : (0.4 + shown * 0.9) * Math.sin(f.t * 70);
  var grip = f.holding ? -10 : 0;
  E.throttle.setAttribute("transform", "rotate(" + grip + " 920 452)");
  // the wheelie: the cockpit drops away, the bike crosses the whole frame,
  // lifts on its rear wheel, holds it, and rides out
  var wt = f.wt, drop = wheelie ? inOut(clamp(wt / 0.55)) : 0;
  E.body.setAttribute("transform", "translate(0 " + (vib * 0.6 + drop * 300).toFixed(2) + ")");
  E.cockpit.style.opacity = (1 - drop).toFixed(3);
  if (wheelie) {
    var enter = outCubic(clamp((wt - 0.2) / 0.9));
    var lift = outBack(clamp((wt - 1.0) / 0.7));
    var exit = inCubic(clamp((wt - 2.9) / 0.9));
    var bx = -1150 + 1150 * enter + 1400 * exit;
    var ang = -26 * lift + (wt > 1.7 && wt < 3.2 ? Math.sin((wt - 1.7) * 5) * 1.6 : 0);
    E.bike.style.opacity = "1";
    E.bikeG.setAttribute("transform", "translate(" + bx.toFixed(1) + " 0) rotate(" + ang.toFixed(2) + " 250 530)");
    E.shadow.setAttribute("transform", "translate(" + bx.toFixed(1) + " 0)");
    E.shadow.setAttribute("rx", (330 - 130 * lift).toFixed(0));
    E.shadow.setAttribute("cx", (505 - 190 * lift).toFixed(0));
    E.lines.setAttribute("transform", "translate(" + (bx + ((f.t * 900) % 300)).toFixed(1) + " 0)");
    E.lines.setAttribute("opacity", (0.5 * enter * (1 - exit)).toFixed(2));
    spin = (spin + 1200 * Math.min(1, 0.3 + wt) * (1 / 60)) % 360;
    for (var m = 0; m < E.wheels.length; m++) {
      var cx = m === 0 ? 250 : 760;
      E.wheels[m].setAttribute("transform", "rotate(" + spin.toFixed(1) + " " + cx + " 440)");
    }
    E.world.style.opacity = (1 - clamp((wt - 3.2) / 0.6) * 0.85).toFixed(3);
  } else {
    E.bike.style.opacity = "0";
    E.world.style.opacity = "1";
  }
}

export var drawnRide = { draw: draw, thanksAt: 3.4 };
