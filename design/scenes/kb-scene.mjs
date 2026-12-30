/*
 * The start page's one scene: a desktop setup on pure black - a monitor, a
 * full-size keyboard with a green underglow, and a mouse. The first scroll
 * zooms the camera down to a top view of the keyboard, and every later scroll
 * glides it from key to key. The whole site lives on the keys: company logos
 * on letters, projects on F1-F4, navigation on the number pad, actions on the
 * left, and the story on a small LED screen. A hand appears only to press a
 * key, then leaves the frame.
 *
 * Fetched by keyboard/stage.mjs, which owns the content, the scroll and the
 * input; this module only draws, and reports which key is under the pointer
 * or was picked.
 *
 * For realism: sculpted keycaps (tapered, with a PBT grain), a varnished
 * walnut desk, an aluminium monitor stand behind real screen glass, a desk
 * lamp's pool of warm light, and on larger screens a bloom pass, so the RGB
 * and the screen glow the way a camera sees them.
 *
 * Units are metres, so the hand model (WebXR generic hand, MIT, Amazon 2019)
 * and the keyboard share a scale: a key pitch is 19 mm, as on a real board.
 */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Group, Mesh, MeshStandardMaterial,
  MeshPhysicalMaterial, MeshBasicMaterial, PlaneGeometry, CylinderGeometry, BoxGeometry, SphereGeometry, CanvasTexture,
  SRGBColorSpace, NeutralToneMapping, PCFShadowMap, DirectionalLight, PointLight,
  HemisphereLight, PMREMGenerator, Vector3, Vector2, Raycaster, MathUtils, RepeatWrapping,
  Fog, AdditiveBlending, LinearMipmapLinearFilter, Float32BufferAttribute, SpotLight, CatmullRomCurve3, TubeGeometry,
  HalfFloatType, WebGLRenderTarget, Box3
} from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { teardown } from "./teardown.mjs";
import { loadHand, rig, pose, tipOffset, pointing } from "./hands.mjs";

const U = 0.019;          // key pitch
const CAP = 0.0176;       // 1u cap width at the base
const CAP_H = 0.0072;     // cap height
const BODY_Y = 0.0115;    // top of the keyboard deck
const ROW_GAP_FN = 0.4;   // extra gap under the function row, in units
const GREEN = 0x79b397;   // the main site's signal green
const MOUSE_STRIP = 0x3f8a66;
const PX_PER_U = 512;     // texture pixels per key unit, for the content keys
const TOP_TAPER = 0.9;    // a keycap's top is narrower than its base
const DESK_DARK = 0x3b2a20;   // walnut
const BLOOM = 0.24;
/* every plain legend glows at this one resting level, whatever the key is doing */
const FACE_GLOW = 0.3;
/* a logo is printed in its own colours and shown unlit at this one level, so
   the lamp cannot overexpose it and its whites stay well under the bloom's
   threshold (linear ~0.5 against 0.93): a white mark reads as white, not as
   a light. A logo on a light tile sits a step lower, as the tile is all white */
const LOGO_LEVEL = 0xbdbdbd, TILE_LEVEL = 0xa9a9a9;
/* a coloured icon has next to no white in it, so it can shine brighter */
const PIC_LEVEL = 0xececec;

/* ---------- keyboard layout ---------- */
/* main block, row by row: [code, legend, width]; a null code is a gap */
const MAIN = [
  [["Escape", "esc", 1], [null, "", 1], ["F1", "F1", 1], ["F2", "F2", 1], ["F3", "F3", 1], ["F4", "F4", 1], [null, "", 0.5],
   ["F5", "F5", 1], ["F6", "F6", 1], ["F7", "F7", 1], ["F8", "F8", 1], [null, "", 0.5],
   ["F9", "F9", 1], ["F10", "F10", 1], ["F11", "F11", 1], ["F12", "F12", 1]],
  [["Backquote", "`", 1], ["Digit1", "1", 1], ["Digit2", "2", 1], ["Digit3", "3", 1], ["Digit4", "4", 1], ["Digit5", "5", 1],
   ["Digit6", "6", 1], ["Digit7", "7", 1], ["Digit8", "8", 1], ["Digit9", "9", 1], ["Digit0", "0", 1], ["Minus", "-", 1],
   ["Equal", "=", 1], ["Backspace", "backspace", 2]],
  [["Tab", "tab", 1.5], ["KeyQ", "Q", 1], ["KeyW", "W", 1], ["KeyE", "E", 1], ["KeyR", "R", 1], ["KeyT", "T", 1], ["KeyY", "Y", 1],
   ["KeyU", "U", 1], ["KeyI", "I", 1], ["KeyO", "O", 1], ["KeyP", "P", 1], ["BracketLeft", "[", 1], ["BracketRight", "]", 1],
   ["Backslash", "\\", 1.5]],
  [["CapsLock", "caps", 1.75], ["KeyA", "A", 1], ["KeyS", "S", 1], ["KeyD", "D", 1], ["KeyF", "F", 1], ["KeyG", "G", 1],
   ["KeyH", "H", 1], ["KeyJ", "J", 1], ["KeyK", "K", 1], ["KeyL", "L", 1], ["Semicolon", ";", 1], ["Quote", "'", 1],
   ["Enter", "enter", 2.25]],
  [["ShiftLeft", "shift", 2.25], ["KeyZ", "Z", 1], ["KeyX", "X", 1], ["KeyC", "C", 1], ["KeyV", "V", 1], ["KeyB", "B", 1],
   ["KeyN", "N", 1], ["KeyM", "M", 1], ["Comma", ",", 1], ["Period", ".", 1], ["Slash", "/", 1], ["ShiftRight", "shift", 2.75]],
  [["ControlLeft", "ctrl", 1.25], ["MetaLeft", "meta", 1.25], ["AltLeft", "alt", 1.25], ["Space", "", 6.25],
   ["AltRight", "alt", 1.25], ["MetaRight", "meta", 1.25], ["ContextMenu", "menu", 1.25], ["ControlRight", "ctrl", 1.25]]
];
/* navigation cluster and number pad: [code, legend, x, row, w, h] in units */
const SIDE = [
  ["PrintScreen", "prt sc", 15.25, 0], ["ScrollLock", "scr lk", 16.25, 0], ["Pause", "pause", 17.25, 0],
  ["Insert", "ins", 15.25, 1], ["Home", "home", 16.25, 1], ["PageUp", "pg up", 17.25, 1],
  ["Delete", "del", 15.25, 2], ["End", "end", 16.25, 2], ["PageDown", "pg dn", 17.25, 2],
  ["ArrowUp", "▲", 16.25, 4], ["ArrowLeft", "◀", 15.25, 5], ["ArrowDown", "▼", 16.25, 5], ["ArrowRight", "▶", 17.25, 5],
  ["LaunchApp1", "calc", 18.5, 0], ["Lock", "lock", 19.5, 0],
  ["NumLock", "num", 18.5, 1], ["NumpadDivide", "/", 19.5, 1], ["NumpadMultiply", "*", 20.5, 1], ["NumpadSubtract", "-", 21.5, 1],
  ["Numpad7", "7", 18.5, 2], ["Numpad8", "8", 19.5, 2], ["Numpad9", "9", 20.5, 2], ["NumpadAdd", "+", 21.5, 2, 1, 2],
  ["Numpad4", "4", 18.5, 3], ["Numpad5", "5", 19.5, 3], ["Numpad6", "6", 20.5, 3],
  ["Numpad1", "1", 18.5, 4], ["Numpad2", "2", 19.5, 4], ["Numpad3", "3", 20.5, 4], ["NumpadEnter", "enter", 21.5, 4, 1, 2],
  ["Numpad0", "0", 18.5, 5, 2, 1], ["NumpadDecimal", ".", 20.5, 5]
];
const BOARD_U = 22.5;
/* the story's LED screen, top right, where a media display would be: its
   right edge, and its row. It covers the keys under it */
const ROLLER = { code: "VolumeRoller", right: 22.5, row: 0 };

function rowZ(row) { return (row + (row >= 0.5 ? ROW_GAP_FN : 0) - 2.9) * U; }
function layout(ledWidth) {
  const keys = [];
  MAIN.forEach((row, r) => {
    let x = 0;
    row.forEach(([code, legend, w]) => { if (code) keys.push({ code, legend, x: x + w / 2, row: r, w, h: 1 }); x += w; });
  });
  SIDE.filter(([, , x, r]) => r !== ROLLER.row || x < ROLLER.right - ledWidth).forEach(([code, legend, x, r, w = 1, h = 1]) => keys.push({ code, legend, x: x + w / 2, row: r + (h - 1) / 2, w, h }));
  for (const k of keys) { k.px = (k.x - BOARD_U / 2) * U; k.pz = rowZ(k.row); }
  return keys;
}

/* ---------- canvas helpers ---------- */
function canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
const FONT = '"Inter", "Helvetica Neue", Arial, system-ui, sans-serif';
const MONO = '"JetBrains Mono", "SFMono-Regular", Menlo, Consolas, monospace';
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
/* a key's face: black, a hint of the dish, and a faint green edge */
function drawFace(ctx, x, y, w, h, edge, face = "#060707") {
  ctx.fillStyle = face; ctx.fillRect(x, y, w, h);
  const g = ctx.createRadialGradient(x + w / 2, y + h * 0.45, 0, x + w / 2, y + h / 2, Math.max(w, h) * 0.75);
  g.addColorStop(0, "rgba(255,255,255,0.035)"); g.addColorStop(1, "rgba(0,0,0,0.25)");
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const lw = Math.max(1.5, h * 0.018);
  ctx.strokeStyle = "rgba(121,179,151," + edge + ")"; ctx.lineWidth = lw;
  roundRect(ctx, x + lw, y + lw, w - lw * 2, h - lw * 2, h * 0.1); ctx.stroke();
}

/* ---------- the module ---------- */
export async function mount(opts) {
  // look: storyWidth, the story screen's width in keys; cap and face, the plain keys' colours; content, the other keys' faces
  const look = Object.assign({ storyWidth: 2, cap: 0x070808, face: "#060707", content: "#060707" }, opts.look);
  const { canvas: el, keys: special = [], checkpoints = [], base = "", onHover = () => {}, onPick = () => {}, onLost = () => {}, onRest = () => {} } = opts;
  const renderer = new WebGLRenderer({ canvas: el, antialias: true, alpha: false, powerPreference: "high-performance" });
  // the pixel ratio steps down on a machine that cannot keep up (see the frame loop)
  const fullDpr = Math.min(window.devicePixelRatio || 1, opts.maxDpr || 1.75);
  let dpr = fullDpr;
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  // the shadows only change while a key or the hand moves: drawn again then, not every frame
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  function onContextLost(e) { e.preventDefault(); disposed = true; onLost(); }
  el.addEventListener("webglcontextlost", onContextLost);

  const scene = new Scene();
  scene.background = new Color(0x000000);
  scene.fog = new Fog(0x000000, 1.15, 2.1);
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.2;

  const camera = new PerspectiveCamera(32, 1, 0.01, 12);
  /* bloom, on screens wide enough to show it: the RGB, the screen and the LED
     glow into the air around them. A phone draws the scene directly */
  let composer = null, bloom = null;
  if ((opts.bloom !== false) && window.innerWidth > 760) {
    try {
      const rt = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 });
      composer = new EffectComposer(renderer, rt);
      composer.addPass(new RenderPass(scene, camera));
      bloom = new UnrealBloomPass(new Vector2(1, 1), BLOOM, 0.45, 0.93);
      composer.addPass(bloom);
      composer.addPass(new OutputPass());
    } catch (e) { composer = null; bloom = null; }
  }
  function draw() { if (composer) composer.render(); else renderer.render(scene, camera); }

  /* lights: a soft key light from the front left, a green rim from behind,
     and the monitor's own glow */
  const hemi = new HemisphereLight(0xd8e6df, 0x000000, 0.22); scene.add(hemi);
  const key = new DirectionalLight(0xfff4ea, 1.5);
  key.position.set(-0.28, 0.9, 0.42); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.00025; key.shadow.normalBias = 0.0015; key.shadow.radius = 5;
  Object.assign(key.shadow.camera, { left: -0.32, right: 0.32, top: 0.24, bottom: -0.24, near: 0.3, far: 1.6 });
  scene.add(key, key.target);
  // a desk lamp off to the left: a warm pool on the desk that falls off into the dark
  const lamp = new SpotLight(0xffd9b0, 1.6, 2.4, 0.62, 0.85, 1.4);
  lamp.position.set(-0.55, 0.75, 0.2); lamp.target.position.set(0.02, 0, -0.02);
  scene.add(lamp, lamp.target);
  // and a cool one from the right, so the keyboard and mouse stand out: warm
  // on one side and cool on the other, the way a photographer would light it
  const fill = new SpotLight(0xd3e3ff, 0.55, 2.2, 0.46, 1, 1.4);
  fill.position.set(0.55, 0.7, 0.4); fill.target.position.set(0.04, 0, 0.02);
  scene.add(fill, fill.target);
  const rim = new DirectionalLight(GREEN, 0.6); rim.position.set(0.2, 0.35, -0.9); scene.add(rim);
  const screenGlow = new PointLight(0xbfe3d2, 0.6, 0.9, 1.6); screenGlow.position.set(0, 0.3, -0.25); scene.add(screenGlow);
  /* a small green light down at the plate under the key the page is on: it
     lights the neighbours' sides and the plate, never the key's own logo */
  const spot = new PointLight(GREEN, 0, 0.07, 2); scene.add(spot);

  /* desk: dark varnished walnut, lit only where the lamp and the screen reach.
     No bump map on it: seen straight down from the top view, bump mapping on
     a flat plane can give NaN pixels, which the bloom spreads over the frame */
  const woodMaps = woodTextures(maxAniso);
  /* a real desk, not an endless surface: a walnut top 1.2 m wide with its
     front edge in the first shot, black steel legs down to the floor, and a
     wall behind, all falling off into the dark past the lamp's reach */
  const DESK_W = 1.22, DESK_D = 1.04, DESK_T = 0.032, DESK_Z = -0.12, DESK_X = 0.04, FLOOR_Y = -0.74;
  for (const t of [woodMaps.map, woodMaps.rough]) t.repeat.set(9 * DESK_W / 14, 7 * DESK_D / 10);
  const desk = new Mesh(new RoundedBoxGeometry(DESK_W, DESK_T, DESK_D, 4, 0.006), new MeshPhysicalMaterial({ color: DESK_DARK, map: woodMaps.map, roughnessMap: woodMaps.rough, roughness: 1, clearcoat: 0.16, clearcoatRoughness: 0.45, metalness: 0 }));
  desk.position.set(DESK_X, -DESK_T / 2, DESK_Z); desk.receiveShadow = true; scene.add(desk);
  const steel = new MeshStandardMaterial({ color: 0x15171a, roughness: 0.5, metalness: 0.65 });
  const legH = -FLOOR_Y - DESK_T;
  for (const sx of [-1, 1]) {
    const x = DESK_X + sx * (DESK_W / 2 - 0.07);
    for (const z of [DESK_Z + DESK_D / 2 - 0.08, DESK_Z - DESK_D / 2 + 0.08]) {
      const post = new Mesh(new BoxGeometry(0.036, legH, 0.036), steel); post.position.set(x, FLOOR_Y + legH / 2, z); scene.add(post);
    }
    const rail = new Mesh(new BoxGeometry(0.036, 0.036, DESK_D - 0.12), steel); rail.position.set(x, -DESK_T - 0.018, DESK_Z); scene.add(rail);
    const foot = new Mesh(new BoxGeometry(0.036, 0.022, DESK_D - 0.08), steel); foot.position.set(x, FLOOR_Y + 0.011, DESK_Z); scene.add(foot);
  }
  const floor = new Mesh(new PlaneGeometry(8, 6), new MeshStandardMaterial({ color: 0x0d0e0e, roughness: 0.92 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR_Y; scene.add(floor);
  const wall = new Mesh(new PlaneGeometry(8, 3), new MeshStandardMaterial({ color: 0x131615, roughness: 0.96 }));
  wall.position.set(0, FLOOR_Y + 1.5, DESK_Z - DESK_D / 2 - 0.16); scene.add(wall);
  const mat = new Mesh(new RoundedBoxGeometry(0.9, 0.003, 0.34, 2, 0.012), new MeshStandardMaterial({ color: 0x020202, roughness: 0.97, map: feltTexture() }));
  mat.position.set(0.04, 0.0015, 0.045); mat.receiveShadow = true; scene.add(mat);

  /* ---------- keyboard ---------- */
  const board = new Group(); scene.add(board);
  const deckW = BOARD_U * U + 0.02, deckD = (6 + ROW_GAP_FN) * U + 0.022;
  const deckZ = (rowZ(0) + rowZ(5)) / 2;
  const deck = new Mesh(new RoundedBoxGeometry(deckW, BODY_Y, deckD, 4, 0.006),
    new MeshPhysicalMaterial({ color: 0x0a0b0b, metalness: 0.6, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.4 }));
  deck.position.set(0, BODY_Y / 2, deckZ); deck.castShadow = true; deck.receiveShadow = true; board.add(deck);

  const keys = layout(look.storyWidth);
  const specialByCode = {};
  special.forEach((s) => { specialByCode[s.code] = s; });

  // the recess the keys sit in, with each key's contact shadow baked in
  const WELL_PX = 2600;
  const wellW = deckW - 0.008, wellD = deckD - 0.008;
  const wc = canvas(WELL_PX, Math.round(WELL_PX * wellD / wellW)); const wctx = wc.getContext("2d");
  wctx.fillStyle = "#050606"; wctx.fillRect(0, 0, wc.width, wc.height);
  const toWell = (x, z) => [(x + wellW / 2) / wellW * wc.width, (z - deckZ + wellD / 2) / wellD * wc.height];
  wctx.filter = "blur(" + Math.round(wc.width / 420) + "px)";
  wctx.fillStyle = "rgba(0,0,0,0.85)";
  const pxU = wc.width / wellW * U;
  for (const k of keys) {
    const [cx, cz] = toWell(k.px, k.pz);
    const w = (k.w - 0.04) * pxU, d = (k.h - 0.04) * pxU;
    wctx.fillRect(cx - w / 2, cz - d / 2 + pxU * 0.03, w, d);
  }
  wctx.filter = "none";
  const wellTex = new CanvasTexture(wc); wellTex.colorSpace = SRGBColorSpace; wellTex.anisotropy = maxAniso;
  const well = new Mesh(new PlaneGeometry(wellW, wellD), new MeshStandardMaterial({ map: wellTex, roughness: 0.9 }));
  well.rotation.x = -Math.PI / 2; well.position.set(0, BODY_Y + 0.0002, deckZ); well.receiveShadow = true; board.add(well);

  // the RGB: a soft green spill around every key, and the underglow on the desk
  const glowTex = glowTexture();
  const plainGlows = [];
  const grain = grainTexture(maxAniso);
  const capMat = new MeshPhysicalMaterial({ color: look.cap, roughness: 0.95, roughnessMap: grain, metalness: 0, clearcoat: 0.08, clearcoatRoughness: 0.6 });
  const ATLAS = 4096, CELL = 168;
  const atlas = canvas(ATLAS, ATLAS / 2); const actx = atlas.getContext("2d");
  actx.fillStyle = look.face; actx.fillRect(0, 0, ATLAS, ATLAS / 2);
  let ax = 0, ay = 0;
  const capGeoms = [], topGeoms = [];
  const pickables = [];
  const specialMeshes = {};
  const loads = [];
  const handLoad = loadHand(base, "right");

  for (const k of keys) {
    const w = CAP + (k.w - 1) * U, d = CAP + (k.h - 1) * U;
    const spec = specialByCode[k.code];
    const capGeo = sculptCap(new RoundedBoxGeometry(w, CAP_H, d, 3, 0.0026));
    const glow = new PlaneGeometry(w + 0.006, d + 0.006); glow.rotateX(-Math.PI / 2);
    if (!spec) {
      capGeo.translate(k.px, BODY_Y + CAP_H / 2, k.pz);
      capGeoms.push(capGeo);
      glow.translate(k.px, BODY_Y + 0.0004, k.pz); plainGlows.push(glow);
      // legend cell in the shared atlas
      const cw = Math.round(CELL * (w - 0.004) / (CAP - 0.004)), ch = Math.round(CELL * (d - 0.004) / (CAP - 0.004));
      if (ax + cw > ATLAS) { ax = 0; ay += CELL * 2 + 8; }
      drawFace(actx, ax, ay, cw, ch, 0.16, look.face);
      if (k.legend) {
        actx.fillStyle = "rgba(214,232,223,0.88)";
        const single = k.legend.length <= 2;
        actx.font = "500 " + Math.round(single ? CELL * 0.34 : CELL * 0.2) + "px " + FONT;
        actx.textBaseline = "top"; actx.textAlign = "left";
        actx.fillText(k.legend, ax + CELL * 0.17, ay + CELL * 0.15);
      }
      const top = new PlaneGeometry((w - 0.004) * TOP_TAPER, (d - 0.004) * TOP_TAPER);
      top.rotateX(-Math.PI / 2);
      top.translate(k.px, BODY_Y + CAP_H + 0.00006, k.pz);
      const uv = top.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (ax + uv.getX(i) * cw) / ATLAS, 1 - (ay + (1 - uv.getY(i)) * ch) / (ATLAS / 2));
      topGeoms.push(top);
      ax += cw + 8;
    } else {
      // a key that holds part of the site gets its own mesh and face, and moves
      const g = new Group(); g.position.set(k.px, BODY_Y, k.pz);
      const light = new Color(spec.glow || GREEN);
      const cm = new MeshPhysicalMaterial({ color: 0x070808, roughness: 0.92, roughnessMap: grain, clearcoat: 0.1, clearcoatRoughness: 0.55,
        emissive: light, emissiveIntensity: 0 });
      const cap = new Mesh(capGeo, cm); cap.position.y = CAP_H / 2; cap.castShadow = true; cap.receiveShadow = true;
      g.add(cap);
      const tc = canvas(Math.round(PX_PER_U * (w - 0.004) / (CAP - 0.004)), Math.round(PX_PER_U * (d - 0.004) / (CAP - 0.004)));
      const tex = new CanvasTexture(tc); tex.colorSpace = SRGBColorSpace; tex.anisotropy = maxAniso; tex.minFilter = LinearMipmapLinearFilter;
      const top = new Mesh(new PlaneGeometry((w - 0.004) * TOP_TAPER, (d - 0.004) * TOP_TAPER), new MeshBasicMaterial({ map: tex, color: spec.pic ? PIC_LEVEL : spec.tile ? TILE_LEVEL : LOGO_LEVEL }));
      top.rotation.x = -Math.PI / 2; top.position.y = CAP_H + 0.00006; top.receiveShadow = true; g.add(top);
      const ring = new Mesh(glow, new MeshBasicMaterial({ map: glowTex, color: light, transparent: true, opacity: 0.3, blending: AdditiveBlending, depthWrite: false }));
      ring.position.y = 0.0004; g.add(ring);
      board.add(g);
      const entry = { key: k, spec, group: g, cap, top, ring, tc, tex, light, press: 0, lit: 0 };
      specialMeshes[spec.id] = entry;
      cap.userData.id = spec.id; top.userData.id = spec.id;
      pickables.push(cap, top);
      loads.push(paintSpecial(entry, base, look.content));
    }
  }
  const atlasTex = new CanvasTexture(atlas); atlasTex.colorSpace = SRGBColorSpace; atlasTex.anisotropy = maxAniso;
  atlasTex.minFilter = LinearMipmapLinearFilter;
  const caps = new Mesh(mergeGeometries(capGeoms), capMat); caps.castShadow = true; caps.receiveShadow = true; board.add(caps);
  const tops = new Mesh(mergeGeometries(topGeoms), new MeshStandardMaterial({ map: atlasTex, roughness: 0.55, emissiveMap: atlasTex, emissive: new Color(0xffffff), emissiveIntensity: FACE_GLOW }));
  tops.receiveShadow = true; board.add(tops);
  const plainGlow = new Mesh(mergeGeometries(plainGlows), new MeshBasicMaterial({ map: glowTex, color: GREEN, transparent: true, opacity: 0.22, blending: AdditiveBlending, depthWrite: false }));
  board.add(plainGlow);
  // per-key colour for party mode: white leaves the material's green alone
  const pgPos = plainGlow.geometry.attributes.position;
  const pgCol = new Float32BufferAttribute(new Float32Array(pgPos.count * 3).fill(1), 3);
  plainGlow.geometry.setAttribute("color", pgCol); plainGlow.material.vertexColors = true;

  // underglow: a green pool on the desk, and a lit strip along the front edge
  const poolTex = poolTexture();
  const pool = new Mesh(new PlaneGeometry(deckW + 0.12, deckD + 0.1), new MeshBasicMaterial({ map: poolTex, color: GREEN, transparent: true, opacity: 0.34, blending: AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.0032, deckZ); board.add(pool);
  const strip = new Mesh(new BoxGeometry(deckW - 0.02, 0.0012, 0.0012), new MeshBasicMaterial({ color: 0xa9dcc3 }));
  strip.position.set(0, 0.0011, deckZ + deckD / 2 + 0.0002); board.add(strip);

  /* Hear my story: a small LED screen, top right, where a media display would
     sit. It shows a voice waveform, which moves while the visitor is on it */
  const storySpec = specialByCode[ROLLER.code];
  let led = null;
  if (storySpec) {
    const rx = (ROLLER.right - look.storyWidth / 2 - BOARD_U / 2) * U, rz = rowZ(ROLLER.row);
    const g = new Group(); g.position.set(rx, BODY_Y, rz); board.add(g);
    const LW = look.storyWidth * U + (look.storyWidth > 2 ? -0.0012 : 0.002), LD = 0.017;
    const bezel = new Mesh(new RoundedBoxGeometry(LW, 0.004, LD, 2, 0.0016), new MeshPhysicalMaterial({ color: 0x070808, metalness: 0.5, roughness: 0.35, clearcoat: 0.4 }));
    bezel.position.y = 0.002; bezel.castShadow = true; g.add(bezel);
    const lc = canvas(Math.round((LW - 0.003) / 0.037 * 640), 272); const lctx = lc.getContext("2d");
    const ltex = new CanvasTexture(lc); ltex.colorSpace = SRGBColorSpace; ltex.anisotropy = maxAniso;
    const lscreen = new Mesh(new PlaneGeometry(LW - 0.003, LD - 0.003), new MeshBasicMaterial({ map: ltex, toneMapped: false }));
    lscreen.rotation.x = -Math.PI / 2; lscreen.position.y = 0.0041; g.add(lscreen);
    const ring = new Mesh(new PlaneGeometry(LW + 0.012, LD + 0.012).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: glowTex, color: GREEN, transparent: true, opacity: 0.4, blending: AdditiveBlending, depthWrite: false }));
    ring.position.y = 0.0005; g.add(ring);
    bezel.userData.id = storySpec.id; lscreen.userData.id = storySpec.id;
    pickables.push(bezel, lscreen);
    drawLed(lctx, lc, 0, false); ltex.needsUpdate = true;
    led = { group: g, ctx: lctx, c: lc, tex: ltex, near: false, drawn: 0 };
    specialMeshes[storySpec.id] = { key: { px: rx, pz: rz, w: look.storyWidth, h: 1 }, spec: storySpec, group: g, cap: bezel, top: null, ring, light: new Color(GREEN), press: 0, lit: 0 };
  }

  /* ---------- monitor, mouse ---------- */
  const monitor = new Group(); monitor.position.set(0, 0, -0.33); scene.add(monitor);
  const darkMetal = new MeshPhysicalMaterial({ color: 0x0c0d0d, metalness: 0.7, roughness: 0.38, clearcoat: 0.3 });
  // the stand is bead-blasted aluminium, the panel's back dark plastic
  const alu = new MeshPhysicalMaterial({ color: 0x8d9296, metalness: 1, roughness: 0.34, clearcoat: 0.15 });
  const foot = new Mesh(new RoundedBoxGeometry(0.23, 0.007, 0.16, 4, 0.0034), alu); foot.position.set(0, 0.0035, 0.02); foot.castShadow = true; foot.receiveShadow = true; monitor.add(foot);
  const neck = new Mesh(new RoundedBoxGeometry(0.056, 0.27, 0.012, 4, 0.005), alu); neck.position.set(0, 0.14, -0.034); neck.rotation.x = -0.08; neck.castShadow = true; monitor.add(neck);
  const panel = new Mesh(new RoundedBoxGeometry(0.64, 0.375, 0.012, 4, 0.005), darkMetal); panel.position.set(0, 0.33, -0.007); panel.castShadow = true; monitor.add(panel);
  const back = new Mesh(new RoundedBoxGeometry(0.5, 0.25, 0.028, 4, 0.012), new MeshStandardMaterial({ color: 0x0b0c0c, roughness: 0.7 }));
  back.position.set(0, 0.315, -0.022); monitor.add(back);
  const chinLed = new Mesh(new PlaneGeometry(0.004, 0.0012), new MeshBasicMaterial({ color: GREEN }));
  chinLed.position.set(0.29, 0.1465, 0.0002); monitor.add(chinLed);
  const sc = canvas(1600, 900); const scx = sc.getContext("2d");
  // the hero's headshot, the same cut-out the main site shows beside its heading
  let face = null;
  loads.push(loadImage(base + "avinash-portrait-768.webp").then((img) => { face = img && portraitLayers(img); }));
  const screenTex = new CanvasTexture(sc); screenTex.colorSpace = SRGBColorSpace; screenTex.anisotropy = maxAniso;
  const screen = new Mesh(new PlaneGeometry(0.624, 0.351), new MeshBasicMaterial({ map: screenTex, color: 0xe2e2e2, toneMapped: false }));
  screen.position.set(0, 0.334, 0.0004); monitor.add(screen);
  // the keyboard's cable, off the back of the board and away behind the monitor
  const cable = new Mesh(new TubeGeometry(new CatmullRomCurve3([
    new Vector3(-0.1, BODY_Y * 0.6, deckZ - deckD / 2 - 0.004), new Vector3(-0.1, 0.003, deckZ - deckD / 2 - 0.06),
    new Vector3(-0.04, 0.0025, -0.24), new Vector3(0.02, 0.0025, -0.36), new Vector3(0.03, 0.0025, -0.6)
  ]), 64, 0.0019, 8), new MeshStandardMaterial({ color: 0x0b0c0c, roughness: 0.55 }));
  cable.castShadow = true; scene.add(cable);
  const halo = new Mesh(new PlaneGeometry(0.9, 0.6), new MeshBasicMaterial({ map: glowTex, color: GREEN, transparent: true, opacity: 0.18, blending: AdditiveBlending, depthWrite: false }));
  halo.position.set(0, 0.33, -0.03); monitor.add(halo);

  /* a right-handed mouse on the mat, turned a little inward as a hand leaves
     it. Its wheel turns a notch each time the page steps to a checkpoint */
  const mouseParts = buildMouse(grain, maxAniso);
  const mouse = mouseParts.group; mouse.position.set(0.335, 0.003, 0.085); mouse.rotation.y = 0.14; scene.add(mouse);
  let wheelAt = 0, wheelTo = 0;

  /* ---------- the hand: only there to press ---------- */
  const skin = new MeshPhysicalMaterial({ color: 0x93644e, roughness: 0.58, metalness: 0, sheen: 0.5, sheenRoughness: 0.5, sheenColor: new Color(0xd8a68c), clearcoat: 0.06, clearcoatRoughness: 0.55 });
  const sleeveMat = new MeshStandardMaterial({ color: 0x141616, roughness: 0.95, map: knitTexture() });
  const handG = await handLoad;
  handG.scene.traverse((o) => {
    // the model's normals are faceted at its seams: weld and smooth them
    if (o.isSkinnedMesh && o.geometry && o.geometry.attributes.position) {
      const gm = o.geometry.clone(); gm.deleteAttribute("normal");
      const welded = mergeVertices(gm, 1e-5); welded.computeVertexNormals();
      o.geometry = welded;
    }
  });
  const hand = rig(handG.scene, skin, sleeveMat, 1);
  hand.root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  scene.add(hand.root);
  pose(hand, pointing(0));
  const tipOff = tipOffset(hand, new Vector3());
  hand.root.visible = false;
  await Promise.all(loads);

  /* ---------- state ---------- */
  let pathS = 0;                // 0 desk, 1 top view, 2.. the checkpoints
  let focusId = null;           // a key the camera is held on, off the path
  let hovered = null;
  let active = null;            // the checkpoint key
  let frozen = true;            // nothing draws while the shaders compile, below
  let press = null;             // { id, t, onDip, dipped }
  let width = 1, height = 1;
  let needsFrame = true, running = false, visible = true, disposed = false;
  let frames = 0, shadowTail = 2, slowAvg = 0.016, slowN = 0;
  // after anything moves the scene draws for a little longer, then stops
  // until the next scroll, hover or press
  const IDLE_MS = 2500;
  let lastMove = 0;
  const raycaster = new Raycaster(); const pointer = new Vector2();

  /* the first time the desk is shown, the monitor plays the main site's
     hero: the heading types itself in, the name and role fade up, and the
     headshot glitches twice, as it does there, then everything rests. It is
     laid out for the camera that sees it: larger type for the far camera */
  let typing = null, typed = false, typedDraw = "", shown = {}, heroLayout = "desktop";
  function setScreen(s) {
    s = s || {}; shown = s;
    const home = !s.title && !s.off;
    if (home && !typed) { typed = true; typing = { s, t0: 0 }; drawScreen(scx, sc, s, { face, n: 0, faceA: 0, layout: heroLayout }); }
    else { typing = null; drawScreen(scx, sc, s, { face, layout: heroLayout }); }
    screenTex.needsUpdate = true; wake();
  }
  setScreen(opts.screen);
  const TYPE_AT = 700, PER_CHAR = 48, GLITCH_MS = 450;
  function typeFrame(now) {
    if (!typing.t0) typing.t0 = now;
    const e = now - typing.t0;
    const len = (typing.s.headline || "").length;
    const typedEnd = TYPE_AT + len * PER_CHAR;
    const n = e < TYPE_AT ? 0 : Math.min(len, Math.floor((e - TYPE_AT) / PER_CHAR) + 1);
    const faceA = Math.min(1, e / 600);
    // the caret types, then blinks three times and goes
    const caret = e < typedEnd || (e < typedEnd + 2880 && Math.floor((e - typedEnd) / 480) % 2 === 1);
    let glitch = -1;
    for (const g of [typedEnd + 700, typedEnd + 3400]) if (e >= g && e < g + GLITCH_MS) glitch = Math.floor((e - g) / 150) + (g > typedEnd + 1000 ? 3 : 0);
    const sig = [n, Math.round(faceA * 8), caret, glitch, heroLayout].join(":");
    if (sig !== typedDraw) { typedDraw = sig; drawScreen(scx, sc, typing.s, { face, n, faceA, caret, glitch, layout: heroLayout }); screenTex.needsUpdate = true; }
    if (e > typedEnd + 4200) { drawScreen(scx, sc, typing.s, { face, layout: heroLayout }); screenTex.needsUpdate = true; typing = null; }
  }

  function resize() {
    const r = el.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (w === width && h === height) return;
    width = w; height = h;
    renderer.setSize(width, height, false);
    if (composer) { composer.setPixelRatio(dpr); composer.setSize(width, height); }
    camera.aspect = width / height;
    // a phone is narrow: a wider lens keeps the whole desk in the first shot
    camera.fov = narrow() ? 46 : 32;
    camera.updateProjectionMatrix();
    const layout = narrow() ? "compact" : "desktop";
    if (layout !== heroLayout) {
      heroLayout = layout;
      // a resting hero is redrawn at once; a typing one picks it up next frame
      if (!shown.title && !typing && scx) { drawScreen(scx, sc, shown, { face, layout }); screenTex.needsUpdate = true; }
    }
    needsFrame = true;
  }
  resize();

  function keyWorld(id) {
    const e = specialMeshes[id]; if (!e) return null;
    return new Vector3(e.key.px, BODY_Y + CAP_H, e.key.pz);
  }

  /* ---------- camera ---------- */
  // a pose is where the camera is, where it looks, and which way is up
  function mkPose() { return { pos: new Vector3(), look: new Vector3(), up: new Vector3() }; }
  function lerpPose(out, a, b, t) {
    out.pos.lerpVectors(a.pos, b.pos, t); out.look.lerpVectors(a.look, b.look, t); out.up.lerpVectors(a.up, b.up, t).normalize();
    return out;
  }
  function hfov() { return 2 * Math.atan(Math.tan(MathUtils.degToRad(camera.fov) / 2) * camera.aspect); }
  function narrow() { return camera.aspect < 0.95; }
  function deskPose(out) {
    // the opening shot: monitor, keyboard and mouse as large as the screen
    // allows. A phone looks down a little more, to use its height; a wide
    // screen sits closer the wider it is
    if (narrow()) {
      out.pos.set(0.02, 1.16, 1.56); out.look.set(0.02, 0.1, -0.2);
    } else {
      const near = MathUtils.clamp((camera.aspect - 1) / 0.5, 0, 1);
      out.pos.set(0.02, 0.7 - 0.03 * near, 1.66 - 0.39 * near);
      out.look.set(0.02, 0.08 + 0.095 * near, -0.25);
    }
    out.up.set(0, 1, 0);
    return out;
  }
  // straight down from above a point, framing `span` metres across, with a
  // small lean towards the visitor and a turn of `yaw` radians
  function topPose(out, cx, cz, span, yaw, lean) {
    const dist = Math.max(0.12, (span / 2) / Math.tan(hfov() / 2));
    out.look.set(cx, BODY_Y, cz);
    out.pos.set(cx + Math.sin(yaw) * dist * lean, BODY_Y + dist, cz + Math.cos(yaw) * dist * lean);
    out.up.set(Math.sin(yaw), 0, -Math.cos(yaw));
    return out;
  }
  function overviewPose(out) {
    const span = narrow() ? deckW * 0.62 : deckW * (camera.aspect > 1.25 ? 1.08 : 1.02);
    return topPose(out, 0, deckZ + (narrow() ? 0.012 : 0), span, 0, 0.08);
  }
  // over one key: on a wide screen the key sits right of centre, clear of the
  // card on the left; on a phone it sits in the upper half, above the card
  function keyPose(out, id, i) {
    const p = keyWorld(id); if (!p) return overviewPose(out);
    const n = narrow();
    const span = n ? 0.115 : (camera.aspect > 1.25 ? 0.27 : 0.22);
    const yaw = (i % 2 ? -1 : 1) * 0.07;
    const spanZ = span / camera.aspect;
    const cx = p.x + (n ? 0 : -span * 0.14), cz = p.z + (n ? spanZ * 0.2 : 0);
    return topPose(out, cx, cz, span, yaw, 0.14);
  }
  const _a = mkPose(), _b = mkPose(), goal = mkPose(), cam = mkPose();
  let camInit = false;
  function goalPose(out) {
    if (free) return lerpPose(out, free, free, 0);
    if (focusId) return keyPose(out, focusId, Math.max(0, checkpoints.indexOf(focusId)));
    const s = MathUtils.clamp(pathS, 0, checkpoints.length + 1);
    if (s <= 1) return lerpPose(out, deskPose(_a), overviewPose(_b), ease(s));
    const i = Math.floor(s - 1), f = s - 1 - i;
    const from = i === 0 ? overviewPose(_a) : keyPose(_a, checkpoints[i - 1], i - 1);
    if (f < 1e-4 || i >= checkpoints.length) return lerpPose(out, from, from, 0);
    return lerpPose(out, from, keyPose(_b, checkpoints[i], i), ease(f));
  }

  /* ---------- the view in the visitor's hand ----------
     A drag takes hold of the camera as it is and only ever slides it along
     the board: its height, its angle and its turn stay as they were. The point
     that was under the pointer stays under it; past the board's edge it
     gives, and springs back once let go. */
  let free = null;              // the camera while it is dragged, and where it was left
  let held = null, coast = null, whole = false;
  const _ray = new Vector3(), off = { x: 0, z: 0 };
  // where a point of the screen falls on the board, measured from the camera
  function reach(x, y) {
    const r = el.getBoundingClientRect();
    pointer.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    camera.updateMatrixWorld();
    raycaster.setFromCamera(pointer, camera);
    const d = _ray.copy(raycaster.ray.direction), k = (BODY_Y - camera.position.y) / Math.min(-0.05, d.y);
    return { x: d.x * k, z: d.z * k };
  }
  function slide(x, z) { free.pos.x += x; free.pos.z += z; free.look.x += x; free.look.z += z; }
  // how far the view may go: with a key in it, over every key; else a part of the board's width
  function limits() {
    if (whole) {
      const seen = 2 * free.pos.distanceTo(free.look) * Math.tan(hfov() / 2);
      const x = Math.max(deckW * 0.2, (deckW - seen) / 2 + 0.03), z = deckD * 0.4;
      return { x: [-x, x], z: [deckZ - z, deckZ + z] };
    }
    const xs = [], zs = [];
    for (const id in specialMeshes) { xs.push(specialMeshes[id].key.px); zs.push(specialMeshes[id].key.pz); }
    return { x: [Math.min(...xs), Math.max(...xs)], z: [Math.min(...zs), Math.max(...zs)] };
  }
  // how far past its limit a place is, and what is left of that while it is held there
  function past(v, [lo, hi]) { return v < lo ? v - lo : v > hi ? v - hi : 0; }
  function give(v, range) { const over = past(v, range); return v - over + Math.sign(over) * 0.05 * (1 - Math.exp(-Math.abs(over) / 0.09)); }
  function spotX() { return free.look.x + off.x; }
  function spotZ() { return free.look.z + off.z; }
  /* the content key nearest to where a checkpoint's key sits in the view, or
     the nearest of these */
  function nearest(among) {
    let best = null, least = Infinity;
    for (const id of among || Object.keys(specialMeshes)) {
      if (!specialMeshes[id]) continue;
      const k = specialMeshes[id].key;
      const dx = Math.max(0, Math.abs(spotX() - k.px) - (k.w - 1) * U / 2), dz = Math.max(0, Math.abs(spotZ() - k.pz) - (k.h - 1) * U / 2);
      const d = Math.hypot(dx, dz);
      if (d < least) { least = d; best = id; }
    }
    return best;
  }
  function coastOn(dt) {
    const lim = limits(), ox = past(spotX(), lim.x), oz = past(spotZ(), lim.z);
    const slow = Math.exp(-dt * 4.2), back = 1 - Math.exp(-dt * 11);
    coast.x *= ox ? Math.exp(-dt * 22) : slow; coast.z *= oz ? Math.exp(-dt * 22) : slow;
    slide(coast.x * dt - ox * back, coast.z * dt - oz * back);
    if (Math.hypot(coast.x, coast.z) > 0.004 || Math.abs(ox) + Math.abs(oz) > 0.0004) return;
    coast = null;
    if (whole) onRest(null, null); else onRest(nearest(), nearest(checkpoints));
  }

  /* ---------- the frame loop ---------- */
  const PRESS_IN = 0.34, PRESS_DIP = 0.22, PRESS_OUT = 0.36;
  const _start = new Vector3(), _hover = new Vector3(), _tip = new Vector3();
  /* party mode: the RGB runs a rainbow across the board, left to right */
  let party = false, partyT = 0;
  const stillMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const _hue = new Color();
  function hueAt(x, t) { return _hue.setHSL((((t * 0.14 + x * 1.7) % 1) + 1) % 1, 1, 0.56); }
  function partyFrame(dt) {
    if (!stillMotion) partyT += dt;
    for (let i = 0; i < pgPos.count; i++) { hueAt(pgPos.getX(i), partyT); pgCol.setXYZ(i, _hue.r, _hue.g, _hue.b); }
    pgCol.needsUpdate = true;
    for (const id in specialMeshes) {
      const e = specialMeshes[id]; hueAt(e.group.position.x, partyT);
      e.ring.material.color.copy(_hue);
      if (e.top) e.cap.material.emissive.copy(_hue);
    }
    pool.material.color.copy(hueAt(0, partyT)); strip.material.color.copy(hueAt(0.15, partyT));
    halo.material.color.copy(hueAt(-0.1, partyT)); rim.color.copy(hueAt(0.1, partyT)); spot.color.copy(rim.color);
    mouseParts.strip.material.color.copy(hueAt(0.45, partyT));
  }
  function partyReset() {
    pgCol.array.fill(1); pgCol.needsUpdate = true;
    for (const id in specialMeshes) { const e = specialMeshes[id]; e.ring.material.color.copy(e.light); if (e.top) e.cap.material.emissive.copy(e.light); }
    pool.material.color.set(GREEN); strip.material.color.set(0xa9dcc3); halo.material.color.set(GREEN); rim.color.set(GREEN); spot.color.set(GREEN);
    mouseParts.strip.material.color.set(MOUSE_STRIP);
  }
  function setParty(on) {
    party = !!on;
    plainGlow.material.color.set(party ? 0xffffff : GREEN);
    plainGlow.material.opacity = party ? 0.75 : 0.22;
    pool.material.opacity = party ? 0.6 : (light ? 0.2 : 0.34);
    if (party) partyFrame(0); else partyReset();
  }
  /* light theme: the same desk by day. Only the room changes: the air, the
     wall and floor, the daylight and how much the bloom spreads. The walnut,
     the felt mat, the keycaps, the monitor and the mouse keep their own
     materials, as real ones would in a brighter room */
  let light = false;
  function setTheme(isLight) {
    light = !!isLight;
    const bg = light ? 0xc4c7c2 : 0x000000;
    scene.background.set(bg); scene.fog.color.set(bg);
    floor.material.color.set(light ? 0x7d7870 : 0x0d0e0e); wall.material.color.set(light ? 0xcfcbc3 : 0x131615);
    hemi.intensity = light ? 0.5 : 0.22;
    hemi.color.set(light ? 0xf1f3f0 : 0xd8e6df); hemi.groundColor.set(light ? 0x4a3a2e : 0x000000);
    lamp.intensity = light ? 0.7 : 1.6;
    fill.intensity = light ? 0.2 : 0.55;
    renderer.toneMappingExposure = light ? 1 : 1.14;
    if (bloom) bloom.strength = light ? 0.1 : BLOOM;
    scene.environmentIntensity = light ? 0.34 : 0.2;
    if (!party) pool.material.opacity = light ? 0.2 : 0.34;
  }
  if (opts.light) setTheme(true);
  if (opts.party) setParty(true);

  function frame(now) {
    if (disposed) return;
    running = false;
    const dt = Math.min(0.05, (now - (frame.last || now)) / 1000); frame.last = now;
    let moving = false, meter = false, shadowDirty = false;
    if (typing) { typeFrame(now); moving = true; }
    if (party) { partyFrame(dt); meter = !stillMotion; }

    if (coast) coastOn(dt);
    goalPose(goal);
    if (!camInit) { cam.pos.copy(goal.pos); cam.look.copy(goal.look); cam.up.copy(goal.up); camInit = true; }
    // in hand the board keeps up with the pointer; anywhere else the camera eases
    const ck = held || coast ? 1 : 1 - Math.pow(0.0006, dt);
    if (coast) moving = true;
    if (cam.pos.distanceTo(goal.pos) > 2e-5 || cam.look.distanceTo(goal.look) > 2e-5 || cam.up.distanceTo(goal.up) > 1e-4) moving = true;
    lerpPose(cam, cam, goal, ck);
    camera.position.copy(cam.pos); camera.up.copy(cam.up); camera.lookAt(cam.look);
    // the fog follows the camera, so whatever lies past the subject fades to black
    const camDist = cam.pos.distanceTo(cam.look); scene.fog.near = camDist * 1.15; scene.fog.far = camDist * 2.1;

    // the press: in from below the frame, a dip on the key, then back out
    if (press) {
      moving = true;
      press.t += dt;
      const target = keyWorld(press.id);
      const tIn = press.t / PRESS_IN, tDip = (press.t - PRESS_IN) / PRESS_DIP, tOut = (press.t - PRESS_IN - PRESS_DIP) / PRESS_OUT;
      _tip.copy(target).add(new Vector3(0, 0.0004, 0.0035));
      _hover.copy(_tip).add(new Vector3(0, 0.014, 0.004));
      _start.copy(_tip).add(new Vector3(0.05, 0.07, 0.26));
      let dip = 0;
      const e = specialMeshes[press.id];
      if (tIn < 1) _tip.lerpVectors(_start, _hover, outCubic(tIn));
      else if (tDip < 1) {
        dip = Math.sin(tDip * Math.PI);
        _tip.lerpVectors(_hover, _tip, dip);
        if (e) e.press = Math.min(1, dip * 1.4);
        if (!press.dipped && tDip > 0.45) { press.dipped = true; const cb = press.onDip; if (cb) setTimeout(cb, 0); }
      } else if (tOut < 1) { if (e) e.press = 0; _tip.lerpVectors(_hover, _start, inCubic(tOut)); }
      else { if (e) e.press = 0; press = null; hand.root.visible = false; }
      if (press) {
        hand.root.visible = true;
        pose(hand, pointing(dip));
        hand.root.position.copy(_tip).sub(tipOff);
        hand.root.position.y -= dip * 0.0034;
      }
    }

    /* the key the page is talking about is marked by its backlight alone: the
       ring under it, the green on its sides and the light it spills onto its
       neighbours. Its logo stays at the resting brightness every other key has,
       so the bloom never washes it out and nothing on its face pulses */
    const ek = 1 - Math.pow(0.002, dt);
    for (const id in specialMeshes) {
      const e = specialMeshes[id];
      const want = id === active ? 1 : (id === hovered ? 0.7 : (active ? 0.08 : 0.18));
      const wantUp = id === active ? 1 : 0;
      e.lit += (want - e.lit) * ek;
      e.up = (e.up || 0) + (wantUp - (e.up || 0)) * ek;
      if (Math.abs(want - e.lit) > 0.002) moving = true;
      if (Math.abs(wantUp - e.up) > 0.002) { moving = true; shadowDirty = true; }
      if (e.press) shadowDirty = true;
      e.group.position.y = BODY_Y - e.press * 0.0034 + e.up * 0.0022;
      e.ring.material.opacity = Math.min(1, (party ? 0.6 : 0.14) + 0.86 * e.lit);
      e.ring.scale.setScalar(1 + 0.75 * e.up);
      if (e.top) e.cap.material.emissiveIntensity = 0.05 * e.lit + 0.5 * e.up;
    }
    const ae = active && specialMeshes[active];
    if (ae) { if (!party) spot.color.copy(ae.light); spot.position.set(ae.key.px, BODY_Y + 0.0015, ae.key.pz + 0.004); spot.intensity = 0.014 * ae.up; }
    else spot.intensity = 0;
    // the mouse wheel rolls one notch toward the next stop, as if the visitor's finger turned it
    if (wheelAt !== wheelTo) {
      wheelAt = stillMotion || Math.abs(wheelTo - wheelAt) < 1e-3 ? wheelTo : wheelAt + (wheelTo - wheelAt) * (1 - Math.pow(0.0004, dt));
      mouseParts.wheel.rotation.x = wheelAt; moving = true;
    }
    if (led) {
      // the waveform moves while the visitor is on the story, at about 24 frames a second
      const near = party || active === storySpec.id || hovered === storySpec.id || focusId === storySpec.id;
      if (near && now - led.drawn > 40) { drawLed(led.ctx, led.c, now, true); led.tex.needsUpdate = true; led.drawn = now; }
      else if (!near && led.near) { drawLed(led.ctx, led.c, 0, false); led.tex.needsUpdate = true; }
      led.near = near;
      meter = meter || near;
    }
    if (shadowDirty || press || shadowTail > 0) { renderer.shadowMap.needsUpdate = true; shadowTail = shadowDirty || press ? 2 : shadowTail - 1; }
    draw();
    frames++;
    // a slow machine: if frames in a row take over 30 ms, draw fewer pixels
    if (moving && dt > 0) {
      slowAvg = slowAvg * 0.94 + dt * 0.06;
      if (++slowN > 45 && slowAvg > 0.03 && dpr > 1) {
        dpr = Math.max(1, dpr - 0.25); setDpr(); slowN = 0; slowAvg = 0.016;
      }
    } else if (!moving && dpr < fullDpr && now - lastMove > 350) {
      // at rest the frame is still, so it is drawn sharp again at full resolution
      dpr = fullDpr; setDpr(); slowN = 0; slowAvg = 0.016;
      needsFrame = true; lastMove = now - IDLE_MS + 400;
    }
    needsFrame = false;
    if (moving) lastMove = now;
    if (visible && !frozen && (moving || meter || now - lastMove < IDLE_MS)) schedule(moving, meter ? 33 : 90);
  }
  function setDpr() {
    renderer.setPixelRatio(dpr); renderer.setSize(width, height, false);
    if (composer) { composer.setPixelRatio(dpr); composer.setSize(width, height); }
  }
  let idleTimer = 0;
  function schedule(fast, delay = 90) {
    if (running || disposed || !visible || frozen) return;
    if (fast || needsFrame) { running = true; requestAnimationFrame(frame); return; }
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { if (!running && !frozen) { running = true; requestAnimationFrame(frame); } }, delay);
  }
  function wake() { needsFrame = true; lastMove = performance.now(); schedule(true); }

  /* ---------- picking ---------- */
  function pick(clientX, clientY) {
    const r = el.getBoundingClientRect();
    pointer.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(pickables, false)[0];
    return hit ? hit.object.userData.id : null;
  }
  function onMove(e) {
    if (e.pointerType === "touch" || frozen || held) return;
    const id = pick(e.clientX, e.clientY);
    if (id !== hovered) { hovered = id; el.style.cursor = id ? "pointer" : ""; onHover(id, e); wake(); }
  }
  function onLeave() { if (hovered) { hovered = null; el.style.cursor = ""; onHover(null); wake(); } }
  let downAt = null;
  function onDown(e) { downAt = { x: e.clientX, y: e.clientY }; }
  function onUp(e) {
    if (!downAt || frozen) return;
    const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y);
    downAt = null;
    if (moved > 10) return; // a scroll, not a tap
    const id = pick(e.clientX, e.clientY);
    if (id) onPick(id, e);
  }
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerleave", onLeave);
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointerup", onUp);
  function onVisibility() { visible = !document.hidden; if (visible) wake(); }
  document.addEventListener("visibilitychange", onVisibility);

  /* Compile every shader in the background before the first frame, the hidden
     hand's too: compiled as they are first drawn, they stop the whole page
     for as long as it takes, at the start and again at the first press.
     Shaders differ by where they draw to, so say where that is. */
  if (composer) renderer.setRenderTarget(composer.readBuffer);
  await renderer.compileAsync(scene, camera);
  renderer.setRenderTarget(null);
  frozen = false;
  wake();

  function cancelPress() {
    if (!press) return;
    const e = specialMeshes[press.id]; if (e) e.press = 0;
    press = null; hand.root.visible = false;
  }

  return {
    /* 0: the desk, 1: the top view, 2 + i: checkpoint i; fractions glide */
    setPath(s) { if (Math.abs(s - pathS) > 1e-4) { pathS = s; wake(); } },
    /* hold the camera over a key, off the path; null lets the path lead again */
    focus(id) { if (id !== focusId) { focusId = id && specialMeshes[id] ? id : null; wake(); } },
    /* the view taken hold of at a point of the screen, dragged, and let go at a
       speed in px a second; all: the view is of the whole board, not of a key.
       onRest(id, stop) hears where it comes to rest: the key in view and the
       checkpoint nearest to it, or null */
    grab(x, y, all) {
      if (!free) {
        free = lerpPose(mkPose(), cam, cam, 0);
        whole = !!all;
        const seen = 2 * cam.pos.distanceTo(cam.look) * Math.tan(hfov() / 2);
        off.x = whole || narrow() ? 0 : seen * 0.14; off.z = whole || !narrow() ? 0 : -seen / camera.aspect * 0.2;
      }
      coast = null; downAt = null; hovered = null; el.style.cursor = "";
      const r = reach(x, y);
      held = { x: free.pos.x + r.x, z: free.pos.z + r.z };
      wake();
    },
    drag(x, y) {
      if (!held) return null;
      const r = reach(x, y), lim = limits(), dx = held.x - r.x - free.pos.x, dz = held.z - r.z - free.pos.z;
      slide(give(spotX() + dx, lim.x) - spotX(), give(spotZ() + dz, lim.z) - spotZ());
      wake();
      return whole ? null : nearest();
    },
    release(vx, vy) {
      if (!held) return;
      const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const a = reach(cx, cy), b = reach(cx + 10, cy + 10);
      held = null;
      // never a throw across the whole board
      const cap = (v) => MathUtils.clamp(v, -0.9, 0.9);
      coast = { x: cap(-vx * (b.x - a.x) / 10), z: cap(-vy * (b.z - a.z) / 10) };
      wake();
    },
    /* back to the path, or to the key it is held on */
    letGo() { if (free) { free = held = coast = null; wake(); } },
    /* the camera, as it is: for the QA */
    viewInfo() { return { free: !!free, resting: !held && !coast, pos: cam.pos.toArray(), look: cam.look.toArray(), up: cam.up.toArray() }; },
    /* the checkpoint key, lit */
    /* dir is +1 stepping on, -1 stepping back: the wheel rolls the way a finger would */
    setActive(id, dir) { if (id !== active) { if (active && id) wheelTo -= (dir < 0 ? -1 : 1) * Math.PI / 12; active = id; wake(); } },
    /* the hand presses a key; onDip runs as the key goes down */
    press(id, onDip) {
      if (!specialMeshes[id]) { if (onDip) onDip(); return; }
      cancelPress();
      press = { id, t: 0, onDip, dipped: false };
      wake();
    },
    /* while a panel covers the scene: no press left half done, and no drawing */
    freeze(on) {
      on = !!on;
      if (on === frozen) return;
      if (on) { cancelPress(); hovered = null; el.style.cursor = ""; draw(); frames++; }
      frozen = on;
      if (!on) wake();
    },
    setScreen,
    /* party mode on or off; the theme, light or dark */
    party(on) { setParty(on); wake(); },
    theme(isLight) { setTheme(isLight); renderer.shadowMap.needsUpdate = true; wake(); },
    handVisible() { return hand.root.visible; },
    /* the desk screen's layout, its smallest type in canvas pixels, and how
       tall the screen is on the page in CSS pixels: for the QA's legibility floor */
    screenInfo() {
      screen.updateMatrixWorld();
      const half = screen.geometry.parameters.height / 2;
      const t = new Vector3(0, half, 0).applyMatrix4(screen.matrixWorld).project(camera);
      const btm = new Vector3(0, -half, 0).applyMatrix4(screen.matrixWorld).project(camera);
      return { layout: heroLayout, minFont: heroMinFont(heroLayout), canvasH: sc.height, projH: Math.abs(t.y - btm.y) / 2 * height };
    },
    /* the mouse's size, where it sits and its wheel's turn, for the QA */
    mouseInfo() {
      mouse.updateMatrixWorld(true);
      const b = new Box3().setFromObject(mouseParts.shell);
      return { wheel: wheelTo, wheelAt, size: b.getSize(new Vector3()).toArray(), min: b.min.toArray(), max: b.max.toArray(), mat: { y: 0.003 } };
    },
    /* the room and the desk's own materials, for the QA's theme checks */
    roomInfo() {
      return { bg: scene.background.getHex(), desk: desk.material.color.getHex(), mat: mat.material.color.getHex(), felt: !!mat.material.map,
        hemi: hemi.intensity, lamp: lamp.intensity, exposure: renderer.toneMappingExposure, bloom: bloom ? bloom.strength : null };
    },
    /* a content key's logo brightness and its backlight, as drawn: for the QA */
    glowInfo(id) {
      const e = specialMeshes[id]; if (!e) return null;
      return { face: e.top ? e.top.material.color.getHex() : null, ring: e.ring.material.opacity, cap: e.cap.material.emissiveIntensity };
    },
    frames() { return frames; },
    /* every content key's face, as drawn: for the QA */
    textureInfo() {
      return Object.keys(specialMeshes).filter((id) => specialMeshes[id].tex).map((id) => {
        const t = specialMeshes[id].tex;
        return { id, w: t.image.width, h: t.image.height, anisotropy: t.anisotropy, mipmaps: t.generateMipmaps && t.minFilter === LinearMipmapLinearFilter, max: maxAniso };
      });
    },
    pickAt(x, y) { return pick(x, y); },
    /* where a key is on screen and how wide, in CSS pixels relative to the canvas */
    screenOf(id) {
      const e = specialMeshes[id]; if (!e) return null;
      const c = keyWorld(id), half = (CAP + (e.key.w - 1) * U) / 2;
      const a = c.clone().add(new Vector3(-half, 0, 0)).project(camera), b = c.clone().add(new Vector3(half, 0, 0)).project(camera);
      c.project(camera);
      return { x: (c.x + 1) / 2 * width, y: (1 - c.y) / 2 * height, w: Math.hypot((b.x - a.x) / 2 * width, (b.y - a.y) / 2 * height) };
    },
    resize() { resize(); wake(); },
    destroy() {
      disposed = true; clearTimeout(idleTimer);
      document.removeEventListener("visibilitychange", onVisibility);
      el.removeEventListener("webglcontextlost", onContextLost);
      el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown); el.removeEventListener("pointerup", onUp);
      if (composer) { composer.renderTarget1.dispose(); composer.renderTarget2.dispose(); composer.passes.forEach((p) => p.dispose && p.dispose()); }
      teardown(renderer, scene, [pmrem]);
    }
  };
}

function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function outCubic(t) { return 1 - Math.pow(1 - t, 3); }
function inCubic(t) { return t * t * t; }

/* a keycap's profile: the sides draft in towards the top, as a moulded cap does */
function sculptCap(g) {
  const p = g.attributes.position;
  g.computeBoundingBox();
  const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y;
  for (let i = 0; i < p.count; i++) {
    const t = (p.getY(i) - y0) / (y1 - y0);
    const k = 1 - (1 - TOP_TAPER) * Math.pow(t, 1.3);
    p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
}
/* a mouse, modelled on a modern ergonomic right-handed one: about 120 mm
   long, 63 mm across the palm and 40 mm high at the hump, which sits behind
   the middle. The shell leans a little to the right, as the hand does, and
   flares out low on the thumb side. Two seams split the buttons from each
   other and from the palm; rubber grips run along both sides; the wheel is
   ribbed rubber in its slot; a thin light strip runs round the back.
   The shell is a hemisphere reshaped by these profiles, so its surface can
   also be evaluated directly, which is how the seams and wheel sit on it. */
const MOUSE_L = 0.06;
function mouseHalfW(t) { return 0.0272 + 0.0043 * Math.sin(Math.min(1, t * 1.05) * Math.PI); }
function mouseH(t) { return 0.0185 + 0.0215 * Math.exp(-Math.pow((t - 0.6) / 0.33, 2)); }
function mousePoint(xu, zu, yu, out) {
  // xu, zu, yu: a point on the unit hemisphere; t runs 0 at the front to 1 at the back
  const t = (zu + 1) / 2;
  const fuller = Math.sign(xu) * Math.pow(Math.abs(xu), 0.82);
  const thumb = xu < 0 ? 0.0024 * Math.pow(1 - yu, 2) * Math.sin(Math.min(1, t * 1.25) * Math.PI) : 0;
  const x = fuller * mouseHalfW(t) - thumb;
  const y = mouseH(t) * yu - x * 0.1 * yu;
  return out.set(x, y, zu * MOUSE_L);
}
// a point on the shell's surface, sunk a hair so a seam reads as a groove
function seamPoint(xu, zu) {
  const p = mousePoint(xu, zu, Math.sqrt(Math.max(0, 1 - xu * xu - zu * zu)), new Vector3());
  p.y -= 0.00012;
  return p;
}
function buildMouse(grain, aniso) {
  const group = new Group();
  const P = new Vector3();
  // the shell
  const g = new SphereGeometry(1, 160, 72, 0, Math.PI * 2, 0, Math.PI / 2);
  const pos = g.attributes.position;
  const unit = pos.array.slice();
  for (let i = 0; i < pos.count; i++) { mousePoint(unit[i * 3], unit[i * 3 + 2], unit[i * 3 + 1], P); pos.setXYZ(i, P.x, P.y, P.z); }
  g.computeVertexNormals();
  const plastic = new MeshPhysicalMaterial({ color: 0x17191b, roughness: 0.62, roughnessMap: grain, clearcoat: 0.08, clearcoatRoughness: 0.6 });
  const shell = new Mesh(g, plastic); shell.castShadow = true; shell.receiveShadow = true; group.add(shell);
  // the side grips: the shell's own triangles low on each flank, lifted a hair and in rubber
  const idx = g.index.array, keep = [];
  for (let i = 0; i < idx.length; i += 3) {
    let side = true;
    for (let k = 0; k < 3; k++) {
      const v = idx[i + k], xu = unit[v * 3], yu = unit[v * 3 + 1], t = (unit[v * 3 + 2] + 1) / 2;
      if (!(Math.abs(xu) > 0.62 && yu < 0.55 && yu > 0.06 && t > 0.22 && t < 0.82)) { side = false; break; }
    }
    if (side) keep.push(idx[i], idx[i + 1], idx[i + 2]);
  }
  const grip = g.clone(); grip.setIndex(keep);
  const gp = grip.attributes.position, gn = grip.attributes.normal;
  for (let i = 0; i < gp.count; i++) gp.setXYZ(i, gp.getX(i) + gn.getX(i) * 0.00025, gp.getY(i) + gn.getY(i) * 0.00025, gp.getZ(i) + gn.getZ(i) * 0.00025);
  const rubber = new MeshStandardMaterial({ color: 0x0c0d0e, roughness: 0.95, roughnessMap: grain });
  const grips = new Mesh(grip, rubber); grips.castShadow = true; group.add(grips);
  // the seams: down the middle between the buttons, and across where they meet the palm
  const seamMat = new MeshBasicMaterial({ color: 0x030303 });
  const SPLIT = -0.08, seamA = [], seamB = [];
  for (let i = 0; i <= 24; i++) {
    const zu = -0.995 + (SPLIT + 0.995) * i / 24;
    seamA.push(seamPoint(0, zu));
  }
  const xEnd = Math.sqrt(1 - SPLIT * SPLIT) * 0.8;
  for (let i = 0; i <= 24; i++) {
    const xu = -xEnd + 2 * xEnd * i / 24;
    seamB.push(seamPoint(xu, SPLIT));
  }
  for (const pts of [seamA, seamB]) group.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(pts), 48, 0.00042, 6, false), seamMat));
  // the wheel, ribbed rubber in a dark slot between the buttons
  const WZ = -0.52, top = mousePoint(0, WZ, Math.sqrt(1 - WZ * WZ), new Vector3());
  const slot = new Mesh(new RoundedBoxGeometry(0.0095, 0.006, 0.019, 2, 0.002), new MeshStandardMaterial({ color: 0x040404, roughness: 0.9 }));
  slot.position.set(0, top.y - 0.0022, top.z); group.add(slot);
  const ribs = canvas(256, 16), rc = ribs.getContext("2d");
  rc.fillStyle = "#3a3d40"; rc.fillRect(0, 0, 256, 16);
  rc.fillStyle = "#16181a"; for (let i = 0; i < 32; i++) rc.fillRect(i * 8, 0, 3, 16);
  const ribTex = new CanvasTexture(ribs); ribTex.colorSpace = SRGBColorSpace; ribTex.anisotropy = aniso;
  const wheel = new Group(); wheel.position.set(0, top.y - 0.0028, top.z); group.add(wheel);
  const tyreSide = new MeshStandardMaterial({ color: 0x202224, roughness: 0.7 });
  const tyre = new Mesh(new CylinderGeometry(0.0056, 0.0056, 0.0068, 40, 1), [new MeshStandardMaterial({ map: ribTex, roughness: 0.85 }), tyreSide, tyreSide]);
  tyre.rotation.z = Math.PI / 2; tyre.castShadow = true; wheel.add(tyre);
  // the light strip round the back, just above the base
  const stripPts = [];
  for (let i = 0; i <= 40; i++) {
    const a = -Math.PI * 0.5 + Math.PI * i / 40;                       // from one side round the back to the other
    const xu = Math.sin(a) * 0.999, zu = Math.max(-0.2, Math.cos(a)) * 0.999;
    stripPts.push(mousePoint(xu, zu, 0.08, new Vector3()).multiply(new Vector3(1.012, 1, 1.008)));
  }
  const strip = new Mesh(new TubeGeometry(new CatmullRomCurve3(stripPts), 80, 0.0007, 6, false), new MeshBasicMaterial({ color: MOUSE_STRIP }));
  group.add(strip);
  return { group, wheel, strip, shell };
}
/* ---------- textures ---------- */
/* PBT's fine grain: in the roughness and a touch of bump, so the caps read as
   moulded plastic rather than paint */
function grainTexture(aniso) {
  const W = 256, c = canvas(W, W), ctx = c.getContext("2d"), img = ctx.createImageData(W, W), d = img.data;
  let seed = 19;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < d.length; i += 4) { const n = 150 + rand() * 70; d[i] = d[i + 1] = d[i + 2] = n; d[i + 3] = 255; }
  ctx.putImageData(img, 0, 0);
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(3, 3); t.anisotropy = aniso;
  return t;
}
/* walnut: long wavy grain, darker late wood, a few pores; the colour map is
   a neutral wood tone the material's colour tints (dark walnut, or pale oak) */
function woodTextures(aniso) {
  const W = 768, H = 768;
  const c = canvas(W, H), ctx = c.getContext("2d"), img = ctx.createImageData(W, H), d = img.data;
  const r = canvas(W, H), rctx = r.getContext("2d"), rimg = rctx.createImageData(W, H), rd = rimg.data;
  let seed = 3;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const g = 64, grid = new Float32Array(g * g); for (let i = 0; i < grid.length; i++) grid[i] = rand();
  const vn = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = grid[((iy % g + g) % g) * g + ((ix % g + g) % g)], b = grid[((iy % g + g) % g) * g + (((ix + 1) % g + g) % g)];
    const cc = grid[(((iy + 1) % g + g) % g) * g + ((ix % g + g) % g)], dd = grid[(((iy + 1) % g + g) % g) * g + (((ix + 1) % g + g) % g)];
    return (a * (1 - ux) + b * ux) * (1 - uy) + (cc * (1 - ux) + dd * ux) * uy;
  };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      // the grain runs along x; its rings wander with low-frequency noise
      const warp = vn(x / 180, y / 50) * 9 + vn(x / 40, y / 12) * 1.2;
      const ring = 0.5 + 0.5 * Math.sin((y / 11 + warp) * 1.0);
      const late = Math.pow(ring, 5);
      const fibre = vn(x / 260, y / 1.8);
      const fleck = vn(x / 2.2, y / 1.4);
      let v = 0.6 + 0.1 * vn(x / 220, y / 60) - 0.07 * late - 0.1 * fibre - (fleck > 0.88 ? 0.05 : 0);
      v = Math.max(0, Math.min(1, v));
      const i = (y * W + x) * 4;
      d[i] = 255 * v; d[i + 1] = 214 * v; d[i + 2] = 176 * v; d[i + 3] = 255;
      const ro = 160 + late * 40 + fibre * 30 + (fleck > 0.88 ? 20 : 0);
      rd[i] = rd[i + 1] = rd[i + 2] = ro; rd[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0); rctx.putImageData(rimg, 0, 0);
  const map = new CanvasTexture(c); map.colorSpace = SRGBColorSpace;
  const rough = new CanvasTexture(r);
  for (const t of [map, rough]) { t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(9, 7); t.anisotropy = aniso; t.minFilter = LinearMipmapLinearFilter; }
  return { map, rough };
}
function feltTexture() {
  const c = canvas(256, 256); const ctx = c.getContext("2d");
  const img = ctx.createImageData(256, 256); const d = img.data;
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < d.length; i += 4) { const n = 12 + rand() * 10; d[i] = n; d[i + 1] = n + 1; d[i + 2] = n; d[i + 3] = 255; }
  ctx.putImageData(img, 0, 0);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(6, 3);
  return t;
}
function knitTexture() {
  const c = canvas(128, 128); const ctx = c.getContext("2d");
  ctx.fillStyle = "#141616"; ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "rgba(255,255,255,0.045)";
  for (let x = 0; x < 128; x += 4) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 128); ctx.stroke(); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(8, 4); t.colorSpace = SRGBColorSpace;
  return t;
}
/* the story's LED screen: a label, a play mark and a voice waveform, lit
   green on black like a dot-matrix display. t moves the wave; still, it rests
   in the shape of a spoken phrase */
function drawLed(ctx, c, t, lively) {
  const W = c.width, H = c.height, wide = W > H * 3;
  ctx.fillStyle = "#010302"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(121,179,151,0.07)";
  for (let y = 4; y < H; y += 8) for (let x = 4; x < W; x += 8) ctx.fillRect(x, y, 3, 3);
  ctx.textBaseline = "middle"; ctx.textAlign = "left";
  ctx.fillStyle = "#a9e0c4"; ctx.font = "700 44px " + FONT;
  const px = wide ? 60 : 34, py = wide ? H / 2 : 54, ps = wide ? 1.9 : 1;
  ctx.beginPath(); ctx.moveTo(px, py - 20 * ps); ctx.lineTo(px, py + 20 * ps); ctx.lineTo(px + 32 * ps, py); ctx.closePath(); ctx.fill();
  // a wide screen has room for the words beside the wave, a small one stacks them
  if (wide) { ctx.font = "600 84px " + FONT; ctx.fillText("Hear my story", 150, H / 2 + 4); }
  else ctx.fillText("HEAR MY STORY", 84, 56);
  const from = wide ? W * 0.63 : 30, n = 30, mid = wide ? H / 2 : H * 0.66, gap = (W - from - (wide ? 60 : 30)) / n;
  ctx.shadowColor = "rgba(121,179,151,0.9)"; ctx.shadowBlur = lively ? 18 : 8;
  for (let i = 0; i < n; i++) {
    const env = Math.sin((i + 0.5) / n * Math.PI);
    const v = lively
      ? Math.abs(Math.sin(t / 170 + i * 0.9) * Math.sin(t / 430 + i * 0.37)) * 0.85 + 0.15
      : 0.25 + 0.55 * Math.abs(Math.sin(i * 1.31) * Math.sin(i * 0.47 + 1));
    const h = Math.max(6, env * v * (H * (wide ? 0.72 : 0.46)));
    ctx.fillStyle = lively ? "#9fe6c2" : "#5f9c80";
    ctx.fillRect(from + i * gap, mid - h / 2, gap * 0.56, h);
  }
  ctx.shadowBlur = 0;
}
/* a soft-edged square: the light that spills out from under a key */
function glowTexture() {
  const c = canvas(128, 128); const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 20, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.55, "rgba(255,255,255,0.5)"); g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}
/* the underglow: bright at the board's edge, gone a few centimetres out */
function poolTexture() {
  const c = canvas(512, 256); const ctx = c.getContext("2d");
  ctx.filter = "blur(18px)";
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  roundRect(ctx, 60, 50, 392, 156, 26); ctx.fill();
  ctx.filter = "none";
  return new CanvasTexture(c);
}

/* ---------- key faces ---------- */
function loadImage(src) {
  return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
}
async function paintSpecial(e, base, face) {
  const { tc, spec } = e; const ctx = tc.getContext("2d");
  const W = tc.width, H = tc.height;
  drawFace(ctx, 0, 0, W, H, spec.kind === "role" || spec.kind === "project" ? 0.55 : 0.4, face);
  const hasLabel = !!spec.label;
  if (hasLabel && W > H * 4 && spec.logo) return paintBar(e, await loadImage(base + spec.logo));
  const midY = hasLabel ? H * (spec.pic ? 0.4 : 0.42) : H * (spec.corner ? 0.55 : 0.5);
  const img = spec.logo ? await loadImage(base + spec.logo) : null;
  if (img) {
    const crop = spec.crop || [0, 0, img.naturalWidth, img.naturalHeight];
    const box = spec.pic ? (hasLabel ? 0.62 : 0.7) : hasLabel ? 0.52 : 0.66;
    if (spec.tile) {
      // a dark mark on a black key would vanish: it sits on a light tile
      const tw = W * 0.74, th = H * (hasLabel ? 0.56 : 0.7);
      ctx.fillStyle = "#f4f5f3"; roundRect(ctx, (W - tw) / 2, midY - th / 2, tw, th, H * 0.08); ctx.fill();
    }
    const s = Math.min((W * box) / crop[2], (H * box) / crop[3]);
    const dw = crop[2] * s, dh = crop[3] * s;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, crop[0], crop[1], crop[2], crop[3], (W - dw) / 2, midY - dh / 2, dw, dh);
  } else if (spec.icon) {
    ctx.save(); ctx.translate(W / 2, midY);
    const s = Math.min(W, H) * (hasLabel ? 0.021 : 0.027); ctx.scale(s, s); ctx.translate(-12, -12);
    ctx.strokeStyle = "#b8ecd2"; ctx.lineWidth = 1.8; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.stroke(new Path2D(spec.icon)); ctx.restore();
  } else if (spec.mark) {
    ctx.fillStyle = "#e8f0ec";
    ctx.font = "800 " + Math.round(H * (spec.mark.length > 2 ? 0.24 : 0.34)) + "px " + FONT; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(spec.mark, W / 2, midY);
  }
  if (spec.corner) {
    ctx.fillStyle = "rgba(226,234,230,0.82)"; ctx.font = "600 " + Math.round(H * 0.15) + "px " + FONT;
    ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText(spec.corner, W * 0.085, H * 0.075);
  }
  if (hasLabel) {
    ctx.fillStyle = "#c4f0da";
    let size = Math.round(Math.min(W, H) * (spec.pic ? 0.18 : 0.15));
    ctx.font = "600 " + size + "px " + FONT;
    while (ctx.measureText(spec.label).width > W * 0.86 && size > 10) { size -= 2; ctx.font = "600 " + size + "px " + FONT; }
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.fillText(spec.label, W / 2, H * 0.86);
  }
  e.tex.needsUpdate = true;
}

/* a key as long as the space bar: its picture and its words side by side */
function paintBar(e, img) {
  const { tc, spec } = e, ctx = tc.getContext("2d"), W = tc.width, H = tc.height, size = H * 0.6;
  ctx.font = "600 " + Math.round(H * 0.27) + "px " + FONT;
  const left = (W - size - H * 0.2 - ctx.measureText(spec.label).width) / 2;
  if (img) ctx.drawImage(img, left, (H - size) / 2, size, size);
  ctx.fillStyle = "#e6f3ec"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(spec.label, left + size + H * 0.2, H * 0.52);
  e.tex.needsUpdate = true;
}

/* the monitor. At a checkpoint it is the main site's terminal window, drawn
   to its proportions (its 512 x 272 screen, scaled up), showing that key.
   On the desk it is the main site's hero, cut to what reads at this size.
   st: face (the headshot's layers), n (heading characters typed so far),
   faceA (fade-in), caret, glitch (which glitch frame, or -1), layout */
function drawScreen(ctx, c, s, st = {}) {
  const W = c.width, H = c.height;
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
  if (!s.title) { drawHero(ctx, W, H, s, st); return; }
  const k = W / 512, top = (H - 272 * k) / 2;
  const X = (x) => x * k, Y = (y) => top + y * k;
  // window chrome
  ctx.fillStyle = "#131512"; ctx.fillRect(0, Y(0), W, X(28));
  [["#FF6B4A", 18], ["#79B397", 34], ["#79B397", 50]].forEach(([col, x]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(x), Y(14), X(4), 0, Math.PI * 2); ctx.fill(); });
  ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
  ctx.fillStyle = "#3C3E41"; ctx.font = "400 " + X(10.5) + "px " + MONO;
  ctx.fillText(s.bar || "avinash - session 01", X(72), Y(18));
  ctx.fillStyle = "#79B397"; ctx.font = "400 " + X(13) + "px " + MONO;
  ctx.fillText("> " + (s.cmd || "whoami"), X(34), Y(74));
  ctx.fillStyle = "#FFFFFF"; ctx.font = "700 " + X(40) + "px " + FONT;
  wrap(ctx, s.title, X(32), Y(132), X(450), X(44), 2);
  ctx.fillStyle = "#79B397"; ctx.font = "400 " + X(16) + "px " + FONT;
  wrap(ctx, s.sub || "", X(35), Y(208), X(440), X(22), 2);
  if (s.of) {
    for (let i = 0; i < s.of; i++) {
      ctx.fillStyle = i <= s.at ? "#79B397" : "rgba(220,230,224,0.14)";
      ctx.fillRect(X(35) + i * (X(440) / s.of), Y(248), X(440) / s.of - X(3), X(2.5));
    }
  }
}
const SIGNAL = "#79B397";
/* the hero's two layouts, in the screen canvas's own pixels (1600 x 900).
   Nothing on it is a button and nothing is small: the headline, the name and
   two lines under it, and the headshot. The compact one is for the far, wide-lens
   camera phones and portrait tablets get, so its type is larger still */
const HERO_LAYOUT = {
  desktop: { L: 120, head: 120, step: 130, wrap: 860, name: 64, role: 50, tag: 46, gap: 70, face: 860, faceX: 0.75 },
  compact: { L: 96, head: 122, step: 132, wrap: 900, name: 88, role: 78, tag: 72, gap: 74, face: 900, faceX: 0.78 }
};
function heroMinFont(layout) { const h = HERO_LAYOUT[layout]; return Math.min(h.head, h.name, h.role, h.tag); }
function drawHero(ctx, W, H, s, st) {
  const n = st.n == null ? Infinity : st.n, faceA = s.off ? 0 : st.faceA == null ? 1 : st.faceA;
  const h = HERO_LAYOUT[st.layout] || HERO_LAYOUT.desktop;
  ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
  // a faint green light behind the headshot, as the hero's backdrop
  const g = ctx.createRadialGradient(W * h.faceX, H * 0.5, 0, W * h.faceX, H * 0.5, W * 0.36);
  g.addColorStop(0, "rgba(121,179,151,0.16)"); g.addColorStop(1, "rgba(121,179,151,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // the headshot first, so the headline reads over its edge; its foot fades into the dark
  const f = st.face;
  if (f && faceA > 0) {
    const fh = h.face, fw = fh * f.w / f.h, fx = W * h.faceX - fw / 2, fy = H - fh;
    ctx.globalAlpha = faceA;
    if (st.glitch >= 0) drawGlitch(ctx, f, fx, fy, fw, fh, st.glitch);
    else ctx.drawImage(f.base, fx, fy, fw, fh);
    ctx.globalAlpha = 1;
  }
  // the headline, typed in; then the name and the role line under it
  ctx.font = "800 " + h.head + "px " + FONT;
  if ("letterSpacing" in ctx) ctx.letterSpacing = "-3px";
  const lines = wrapLines(ctx, s.headline || "", h.wrap);
  const block = lines.length * h.step + h.gap + h.name + 20 + h.role + 18 + h.tag;
  const y = Math.round((H - block) / 2 + h.head * 0.8);
  let left = n, cx = h.L, cy = y;
  ctx.fillStyle = "#fff";
  lines.forEach((ln, i) => {
    const part = ln.slice(0, Math.max(0, left)); left -= ln.length + 1;
    const ly = y + i * h.step; ctx.fillText(part, h.L, ly);
    if (part.length) { cx = h.L + ctx.measureText(part).width + 8; cy = ly; }
    else if (i === 0) { cx = h.L; cy = ly; }
  });
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  if (st.caret) { ctx.fillStyle = SIGNAL; ctx.fillRect(cx, cy - h.head * 0.78, 10, h.head * 0.88); }
  const ny = y + (lines.length - 1) * h.step + h.gap + h.name;
  ctx.globalAlpha = faceA;
  ctx.fillStyle = "#fff"; ctx.font = "700 " + h.name + "px " + FONT; ctx.fillText(s.name || "", h.L, ny);
  ctx.fillStyle = SIGNAL; ctx.font = "600 " + h.role + "px " + FONT; ctx.fillText(s.role || "", h.L, ny + 20 + h.role);
  ctx.fillStyle = "#C9D3CE"; ctx.font = "500 " + h.tag + "px " + FONT; ctx.fillText(s.tag || "", h.L, ny + 38 + h.role + h.tag);
  ctx.globalAlpha = 1;
}
function wrapLines(ctx, text, w) {
  const words = String(text).split(" "), out = []; let line = "";
  for (const wd of words) { const t = line ? line + " " + wd : wd; if (ctx.measureText(t).width > w && line) { out.push(line); line = wd; } else line = t; }
  if (line) out.push(line);
  return out;
}
/* the headshot, cut out and faded at the foot, plus a red and a cyan copy
   for the glitch's colour split */
function portraitLayers(img) {
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
  const base = canvas(w, h), b = base.getContext("2d");
  b.drawImage(img, 0, 0);
  b.globalCompositeOperation = "destination-in";
  const fade = b.createLinearGradient(0, 0, 0, h); fade.addColorStop(0, "#000"); fade.addColorStop(0.8, "#000"); fade.addColorStop(1, "rgba(0,0,0,0)");
  b.fillStyle = fade; b.fillRect(0, 0, w, h);
  const tint = (col) => { const t = canvas(w, h), x = t.getContext("2d"); x.drawImage(base, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = col; x.fillRect(0, 0, w, h); return t; };
  return { base, red: tint("#ff2a4a"), cyan: tint("#2affe8"), w, h };
}
/* one frame of the glitch: the picture split into colours and a few bands
   slid sideways. The same frame number always draws the same frame */
function drawGlitch(ctx, f, x, y, w, h, frame) {
  let seed = 7919 * (frame + 3);
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const split = 10 + rnd() * 16;
  ctx.save();
  ctx.drawImage(f.base, x, y, w, h);
  ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= 0.42;
  ctx.drawImage(f.red, x - split, y, w, h);
  ctx.drawImage(f.cyan, x + split, y, w, h);
  ctx.restore();
  const sy = f.h / h;
  for (let i = 0; i < 7; i++) {
    const by = rnd() * h * 0.85, bh = 8 + rnd() * 46, dx = (rnd() - 0.5) * 90;
    ctx.drawImage(f.base, 0, by * sy, f.w, bh * sy, x + dx, y + by, w, bh);
  }
}
function wrap(ctx, text, x, y, w, lh, max) {
  const words = String(text).split(" "); let line = "", n = 0;
  for (let i = 0; i < words.length; i++) {
    const t = line ? line + " " + words[i] : words[i];
    if (ctx.measureText(t).width > w && line) {
      ctx.fillText(line, x, y + n * lh); n++; line = words[i];
      if (n >= max) return;
    } else line = t;
  }
  if (line && n < max) ctx.fillText(line, x, y + n * lh);
}
