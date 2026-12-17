/*
 * The v2 page's one scene: a desktop setup on pure black - a monitor, a
 * full-size keyboard with a green underglow, and a mouse. The first scroll
 * zooms the camera down to a top view of the keyboard, and every later scroll
 * glides it from key to key. The whole site lives on the keys: company logos
 * on letters, projects on F1-F4, navigation on the number pad, actions on the
 * left, and the story on the volume roller. A hand appears only to press a
 * key, then leaves the frame.
 *
 * Bundled with three.js by scripts/build-site.mjs, through scene.mjs, into
 * docs/vendor/v2-scene.js (global V2Scene). The page owns the content, the
 * scroll and the input; this module only draws, and reports which key is
 * under the pointer or was picked.
 *
 * Units are metres, so the hand model (WebXR generic hand, MIT, Amazon 2019)
 * and the keyboard share a scale: a key pitch is 19 mm, as on a real board.
 */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Group, Mesh, MeshStandardMaterial,
  MeshPhysicalMaterial, MeshBasicMaterial, PlaneGeometry, CylinderGeometry, BoxGeometry, SphereGeometry, CanvasTexture,
  SRGBColorSpace, NeutralToneMapping, PCFShadowMap, DirectionalLight, PointLight,
  HemisphereLight, PMREMGenerator, Vector3, Vector2, Raycaster, MathUtils, RepeatWrapping,
  Fog, AdditiveBlending, LinearMipmapLinearFilter
} from "three";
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
const PX_PER_U = 512;     // texture pixels per key unit, for the content keys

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
/* the volume roller, top right, where a media key cluster would be */
const ROLLER = { code: "VolumeRoller", x: 21.5, row: 0 };

function rowZ(row) { return (row + (row >= 0.5 ? ROW_GAP_FN : 0) - 2.9) * U; }
function layout() {
  const keys = [];
  MAIN.forEach((row, r) => {
    let x = 0;
    row.forEach(([code, legend, w]) => { if (code) keys.push({ code, legend, x: x + w / 2, row: r, w, h: 1 }); x += w; });
  });
  SIDE.forEach(([code, legend, x, r, w = 1, h = 1]) => keys.push({ code, legend, x: x + w / 2, row: r + (h - 1) / 2, w, h }));
  for (const k of keys) { k.px = (k.x - BOARD_U / 2) * U; k.pz = rowZ(k.row); }
  return keys;
}

/* ---------- canvas helpers ---------- */
function canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
const FONT = '"Inter", "Helvetica Neue", Arial, system-ui, sans-serif';
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
/* a key's face: black, a hint of the dish, and a faint green edge */
function drawFace(ctx, x, y, w, h, edge) {
  ctx.fillStyle = "#060707"; ctx.fillRect(x, y, w, h);
  const g = ctx.createRadialGradient(x + w / 2, y + h * 0.45, 0, x + w / 2, y + h / 2, Math.max(w, h) * 0.75);
  g.addColorStop(0, "rgba(255,255,255,0.035)"); g.addColorStop(1, "rgba(0,0,0,0.25)");
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const lw = Math.max(1.5, h * 0.018);
  ctx.strokeStyle = "rgba(121,179,151," + edge + ")"; ctx.lineWidth = lw;
  roundRect(ctx, x + lw, y + lw, w - lw * 2, h - lw * 2, h * 0.1); ctx.stroke();
}

/* ---------- the module ---------- */
export async function mount(opts) {
  const { canvas: el, keys: special = [], checkpoints = [], base = "", onHover = () => {}, onPick = () => {}, onLost = () => {} } = opts;
  const renderer = new WebGLRenderer({ canvas: el, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxDpr || 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  function onContextLost(e) { e.preventDefault(); disposed = true; onLost(); }
  el.addEventListener("webglcontextlost", onContextLost);

  const scene = new Scene();
  scene.background = new Color(0x000000);
  scene.fog = new Fog(0x000000, 1.15, 2.1);
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.14;

  const camera = new PerspectiveCamera(32, 1, 0.01, 12);

  /* lights: a soft key light from the front left, a green rim from behind,
     and the monitor's own glow */
  scene.add(new HemisphereLight(0xd8e6df, 0x000000, 0.12));
  const key = new DirectionalLight(0xfff4ea, 1.5);
  key.position.set(-0.28, 0.9, 0.42); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.00025; key.shadow.normalBias = 0.0015; key.shadow.radius = 5;
  Object.assign(key.shadow.camera, { left: -0.32, right: 0.32, top: 0.24, bottom: -0.24, near: 0.3, far: 1.6 });
  scene.add(key, key.target);
  const rim = new DirectionalLight(GREEN, 0.6); rim.position.set(0.2, 0.35, -0.9); scene.add(rim);
  const screenGlow = new PointLight(0xbfe3d2, 0.6, 0.9, 1.6); screenGlow.position.set(0, 0.3, -0.25); scene.add(screenGlow);

  /* desk: near-black, so the green underglow is the only colour on it */
  const desk = new Mesh(new PlaneGeometry(14, 10), new MeshStandardMaterial({ color: 0x020202, roughness: 0.9, metalness: 0 }));
  desk.rotation.x = -Math.PI / 2; desk.receiveShadow = true; scene.add(desk);
  const mat = new Mesh(new RoundedBoxGeometry(0.9, 0.003, 0.34, 2, 0.012), new MeshStandardMaterial({ color: 0x020202, roughness: 0.97, map: feltTexture() }));
  mat.position.set(0.04, 0.0015, 0.045); mat.receiveShadow = true; scene.add(mat);

  /* ---------- keyboard ---------- */
  const board = new Group(); scene.add(board);
  const deckW = BOARD_U * U + 0.02, deckD = (6 + ROW_GAP_FN) * U + 0.022;
  const deckZ = (rowZ(0) + rowZ(5)) / 2;
  const deck = new Mesh(new RoundedBoxGeometry(deckW, BODY_Y, deckD, 4, 0.006),
    new MeshPhysicalMaterial({ color: 0x0a0b0b, metalness: 0.6, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.4 }));
  deck.position.set(0, BODY_Y / 2, deckZ); deck.castShadow = true; deck.receiveShadow = true; board.add(deck);

  const keys = layout();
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
  const capMat = new MeshPhysicalMaterial({ color: 0x050606, roughness: 0.58, metalness: 0, clearcoat: 0.12, clearcoatRoughness: 0.55 });
  const ATLAS = 4096, CELL = 168;
  const atlas = canvas(ATLAS, ATLAS / 2); const actx = atlas.getContext("2d");
  actx.fillStyle = "#060707"; actx.fillRect(0, 0, ATLAS, ATLAS / 2);
  let ax = 0, ay = 0;
  const capGeoms = [], topGeoms = [];
  const pickables = [];
  const specialMeshes = {};
  const loads = [];
  const handLoad = loadHand(base, "right");

  for (const k of keys) {
    const w = CAP + (k.w - 1) * U, d = CAP + (k.h - 1) * U;
    const spec = specialByCode[k.code];
    const capGeo = new RoundedBoxGeometry(w, CAP_H, d, 3, 0.0026);
    const glow = new PlaneGeometry(w + 0.006, d + 0.006); glow.rotateX(-Math.PI / 2);
    if (!spec) {
      capGeo.translate(k.px, BODY_Y + CAP_H / 2, k.pz);
      capGeoms.push(capGeo);
      glow.translate(k.px, BODY_Y + 0.0004, k.pz); plainGlows.push(glow);
      // legend cell in the shared atlas
      const cw = Math.round(CELL * (w - 0.004) / (CAP - 0.004)), ch = Math.round(CELL * (d - 0.004) / (CAP - 0.004));
      if (ax + cw > ATLAS) { ax = 0; ay += CELL * 2 + 8; }
      drawFace(actx, ax, ay, cw, ch, 0.16);
      if (k.legend) {
        actx.fillStyle = "rgba(196,214,205,0.62)";
        const single = k.legend.length <= 2;
        actx.font = "500 " + Math.round(single ? CELL * 0.3 : CELL * 0.17) + "px " + FONT;
        actx.textBaseline = "top"; actx.textAlign = "left";
        actx.fillText(k.legend, ax + CELL * 0.17, ay + CELL * 0.15);
      }
      const top = new PlaneGeometry(w - 0.004, d - 0.004);
      top.rotateX(-Math.PI / 2);
      top.translate(k.px, BODY_Y + CAP_H + 0.00006, k.pz);
      const uv = top.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (ax + uv.getX(i) * cw) / ATLAS, 1 - (ay + (1 - uv.getY(i)) * ch) / (ATLAS / 2));
      topGeoms.push(top);
      ax += cw + 8;
    } else {
      // a key that holds part of the site gets its own mesh and face, and moves
      const g = new Group(); g.position.set(k.px, BODY_Y, k.pz);
      const cm = new MeshPhysicalMaterial({ color: 0x050606, roughness: 0.55, clearcoat: 0.15, clearcoatRoughness: 0.5,
        emissive: new Color(GREEN), emissiveIntensity: 0 });
      const cap = new Mesh(capGeo, cm); cap.position.y = CAP_H / 2; cap.castShadow = true; cap.receiveShadow = true;
      g.add(cap);
      const tc = canvas(Math.round(PX_PER_U * (w - 0.004) / (CAP - 0.004)), Math.round(PX_PER_U * (d - 0.004) / (CAP - 0.004)));
      const tex = new CanvasTexture(tc); tex.colorSpace = SRGBColorSpace; tex.anisotropy = maxAniso; tex.minFilter = LinearMipmapLinearFilter;
      const top = new Mesh(new PlaneGeometry(w - 0.004, d - 0.004), new MeshStandardMaterial({ map: tex, roughness: 0.5, emissiveMap: tex, emissive: new Color(0xffffff), emissiveIntensity: 0.3 }));
      top.rotation.x = -Math.PI / 2; top.position.y = CAP_H + 0.00006; top.receiveShadow = true; g.add(top);
      const ring = new Mesh(glow, new MeshBasicMaterial({ map: glowTex, color: GREEN, transparent: true, opacity: 0.3, blending: AdditiveBlending, depthWrite: false }));
      ring.position.y = 0.0004; g.add(ring);
      board.add(g);
      const entry = { key: k, spec, group: g, cap, top, ring, tc, tex, press: 0, lit: 0 };
      specialMeshes[spec.id] = entry;
      cap.userData.id = spec.id; top.userData.id = spec.id;
      pickables.push(cap, top);
      loads.push(paintSpecial(entry, base));
    }
  }
  const atlasTex = new CanvasTexture(atlas); atlasTex.colorSpace = SRGBColorSpace; atlasTex.anisotropy = maxAniso;
  atlasTex.minFilter = LinearMipmapLinearFilter;
  const caps = new Mesh(mergeGeometries(capGeoms), capMat); caps.castShadow = true; caps.receiveShadow = true; board.add(caps);
  const tops = new Mesh(mergeGeometries(topGeoms), new MeshStandardMaterial({ map: atlasTex, roughness: 0.55, emissiveMap: atlasTex, emissive: new Color(0xffffff), emissiveIntensity: 0.3 }));
  tops.receiveShadow = true; board.add(tops);
  const plainGlow = new Mesh(mergeGeometries(plainGlows), new MeshBasicMaterial({ map: glowTex, color: GREEN, transparent: true, opacity: 0.22, blending: AdditiveBlending, depthWrite: false }));
  board.add(plainGlow);

  // underglow: a green pool on the desk, and a lit strip along the front edge
  const poolTex = poolTexture();
  const pool = new Mesh(new PlaneGeometry(deckW + 0.12, deckD + 0.1), new MeshBasicMaterial({ map: poolTex, color: GREEN, transparent: true, opacity: 0.34, blending: AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.0032, deckZ); board.add(pool);
  const strip = new Mesh(new BoxGeometry(deckW - 0.02, 0.0012, 0.0012), new MeshBasicMaterial({ color: 0xa9dcc3 }));
  strip.position.set(0, 0.0011, deckZ + deckD / 2 + 0.0002); board.add(strip);

  /* the volume roller: Hear my story */
  const storySpec = specialByCode[ROLLER.code];
  let roller = null;
  if (storySpec) {
    const rx = (ROLLER.x - BOARD_U / 2) * U, rz = rowZ(ROLLER.row);
    const g = new Group(); g.position.set(rx, BODY_Y, rz); board.add(g);
    const housing = new Mesh(new RoundedBoxGeometry(0.036, 0.004, 0.016, 2, 0.0018), new MeshStandardMaterial({ color: 0x050606, roughness: 0.8 }));
    housing.position.y = 0.002; g.add(housing);
    const wheel = new Mesh(new CylinderGeometry(0.0072, 0.0072, 0.03, 48, 1), new MeshPhysicalMaterial({ map: knurlTexture(maxAniso), metalness: 0.85, roughness: 0.32, color: 0x8a918d }));
    wheel.rotation.z = Math.PI / 2; wheel.position.y = 0.0062; wheel.castShadow = true; g.add(wheel);
    const ring = new Mesh(new PlaneGeometry(0.046, 0.026).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: glowTex, color: GREEN, transparent: true, opacity: 0.4, blending: AdditiveBlending, depthWrite: false }));
    ring.position.y = 0.0005; g.add(ring);
    // a voice meter beside it, that moves while the roller is hovered or reached
    const bars = [];
    const barMat = new MeshBasicMaterial({ color: GREEN });
    for (let i = 0; i < 5; i++) {
      const b = new Mesh(new BoxGeometry(0.0018, 0.001, 0.0012), barMat);
      b.position.set(-0.012 + i * 0.006, 0.0042, 0.0098); g.add(b); bars.push(b);
    }
    wheel.userData.id = storySpec.id; housing.userData.id = storySpec.id;
    pickables.push(wheel, housing);
    roller = { group: g, wheel, ring, bars, spin: 0, near: false, until: 0 };
    specialMeshes[storySpec.id] = { key: { px: rx, pz: rz, w: 2, h: 1 }, spec: storySpec, group: g, cap: wheel, top: null, ring, press: 0, lit: 0 };
  }

  /* ---------- monitor, mouse ---------- */
  const monitor = new Group(); monitor.position.set(0, 0, -0.33); scene.add(monitor);
  const darkMetal = new MeshPhysicalMaterial({ color: 0x0c0d0d, metalness: 0.7, roughness: 0.38, clearcoat: 0.3 });
  const foot = new Mesh(new RoundedBoxGeometry(0.24, 0.01, 0.17, 3, 0.005), darkMetal); foot.position.set(0, 0.005, 0.02); foot.castShadow = true; foot.receiveShadow = true; monitor.add(foot);
  const neck = new Mesh(new RoundedBoxGeometry(0.05, 0.26, 0.018, 3, 0.006), darkMetal); neck.position.set(0, 0.14, -0.03); neck.castShadow = true; monitor.add(neck);
  const panel = new Mesh(new RoundedBoxGeometry(0.64, 0.375, 0.022, 4, 0.006), darkMetal); panel.position.set(0, 0.33, -0.012); panel.castShadow = true; monitor.add(panel);
  const sc = canvas(1600, 900); const scx = sc.getContext("2d");
  const screenTex = new CanvasTexture(sc); screenTex.colorSpace = SRGBColorSpace; screenTex.anisotropy = maxAniso;
  const screen = new Mesh(new PlaneGeometry(0.624, 0.351), new MeshBasicMaterial({ map: screenTex, toneMapped: false }));
  screen.position.set(0, 0.334, 0.0004); monitor.add(screen);
  const halo = new Mesh(new PlaneGeometry(0.9, 0.6), new MeshBasicMaterial({ map: glowTex, color: GREEN, transparent: true, opacity: 0.18, blending: AdditiveBlending, depthWrite: false }));
  halo.position.set(0, 0.33, -0.03); monitor.add(halo);

  const mouse = new Group(); mouse.position.set(0.31, 0, 0.07); scene.add(mouse);
  const mouseBody = new Mesh(new SphereGeometry(1, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2), new MeshPhysicalMaterial({ color: 0x080909, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.3 }));
  mouseBody.scale.set(0.031, 0.036, 0.06); mouseBody.castShadow = true; mouse.add(mouseBody);
  const mouseGlow = new Mesh(new PlaneGeometry(0.11, 0.17).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: poolTex, color: GREEN, transparent: true, opacity: 0.3, blending: AdditiveBlending, depthWrite: false }));
  mouseGlow.position.y = 0.0032; mouse.add(mouseGlow);
  const wheelM = new Mesh(new CylinderGeometry(0.0045, 0.0045, 0.006, 24), new MeshBasicMaterial({ color: GREEN }));
  wheelM.rotation.z = Math.PI / 2; wheelM.position.set(0, 0.0335, -0.026); mouse.add(wheelM);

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
  let frozen = false;
  let press = null;             // { id, t, onDip, dipped }
  let width = 1, height = 1;
  let needsFrame = true, running = false, visible = true, disposed = false;
  let frames = 0;
  // after anything moves the scene draws for a little longer, then stops
  // until the next scroll, hover or press
  const IDLE_MS = 2500;
  let lastMove = 0;
  const raycaster = new Raycaster(); const pointer = new Vector2();

  function setScreen(s) { drawScreen(scx, sc, s || {}); screenTex.needsUpdate = true; wake(); }
  drawScreen(scx, sc, opts.screen || {}); screenTex.needsUpdate = true;

  function resize() {
    const r = el.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (w === width && h === height) return;
    width = w; height = h;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // a phone is narrow: a wider lens keeps the whole desk in the first shot
    camera.fov = narrow() ? 46 : 32;
    camera.updateProjectionMatrix();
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
    const n = narrow();
    out.pos.set(0.02, n ? 0.95 : 0.5, n ? 1.95 : 1.12);
    out.look.set(0.02, n ? 0.17 : 0.15, -0.2);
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
    const span = narrow() ? deckW * 0.62 : deckW * (camera.aspect > 1.25 ? 1.3 : 1.12);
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
    if (focusId) return keyPose(out, focusId, Math.max(0, checkpoints.indexOf(focusId)));
    const s = MathUtils.clamp(pathS, 0, checkpoints.length + 1);
    if (s <= 1) return lerpPose(out, deskPose(_a), overviewPose(_b), ease(s));
    const i = Math.floor(s - 1), f = s - 1 - i;
    const from = i === 0 ? overviewPose(_a) : keyPose(_a, checkpoints[i - 1], i - 1);
    if (f < 1e-4 || i >= checkpoints.length) return lerpPose(out, from, from, 0);
    return lerpPose(out, from, keyPose(_b, checkpoints[i], i), ease(f));
  }

  /* ---------- the frame loop ---------- */
  const PRESS_IN = 0.34, PRESS_DIP = 0.22, PRESS_OUT = 0.36;
  const _start = new Vector3(), _hover = new Vector3(), _tip = new Vector3();
  function frame(now) {
    if (disposed) return;
    running = false;
    const dt = Math.min(0.05, (now - (frame.last || now)) / 1000); frame.last = now;
    let moving = false, meter = false;

    goalPose(goal);
    if (!camInit) { cam.pos.copy(goal.pos); cam.look.copy(goal.look); cam.up.copy(goal.up); camInit = true; }
    const ck = 1 - Math.pow(0.0006, dt);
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

    for (const id in specialMeshes) {
      const e = specialMeshes[id];
      const want = id === active ? 1 : (id === hovered ? 0.7 : 0.18);
      e.lit += (want - e.lit) * (1 - Math.pow(0.002, dt));
      if (Math.abs(want - e.lit) > 0.002) moving = true;
      e.group.position.y = BODY_Y - e.press * 0.0034;
      e.ring.material.opacity = 0.22 + 0.78 * e.lit;
      if (e.top) {
        e.cap.material.emissiveIntensity = 0.05 * e.lit;
        e.top.material.emissiveIntensity = 0.28 + 0.4 * e.lit;
      }
    }
    if (roller) {
      // the meter plays for a few seconds when the roller is reached or hovered, then rests, so the scene can sleep
      const near = active === storySpec.id || hovered === storySpec.id;
      if (near && !roller.near) roller.until = now + 2600;
      roller.near = near;
      const lively = near && now < roller.until;
      roller.spin += dt * (lively ? 2.2 : 0);
      roller.wheel.rotation.x = roller.spin;
      roller.bars.forEach((b, i) => {
        const h = lively ? 0.0015 + 0.006 * Math.abs(Math.sin(now / 160 + i * 1.7) * Math.sin(now / 410 + i)) : 0.0012;
        b.scale.y = h / 0.001; b.position.y = 0.0036 + h / 2;
      });
      meter = lively;
    }
    renderer.render(scene, camera);
    frames++;
    needsFrame = false;
    if (moving) lastMove = now;
    if (visible && !frozen && (moving || meter || now - lastMove < IDLE_MS)) schedule(moving, meter ? 33 : 90);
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
    if (e.pointerType === "touch" || frozen) return;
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
    /* the checkpoint key, lit */
    setActive(id) { if (id !== active) { active = id; wake(); } },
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
      if (on) { cancelPress(); hovered = null; el.style.cursor = ""; renderer.render(scene, camera); frames++; }
      frozen = on;
      if (!on) wake();
    },
    setScreen,
    handVisible() { return hand.root.visible; },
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
      teardown(renderer, scene, [pmrem]);
    }
  };
}

function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function outCubic(t) { return 1 - Math.pow(1 - t, 3); }
function inCubic(t) { return t * t * t; }

/* ---------- textures ---------- */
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
function knurlTexture(aniso) {
  const c = canvas(256, 64); const ctx = c.getContext("2d");
  ctx.fillStyle = "#6f7672"; ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = "#1c1f1d";
  for (let x = 0; x < 256; x += 6) ctx.fillRect(x, 0, 2, 64);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = aniso;
  return t;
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
async function paintSpecial(e, base) {
  const { tc, spec } = e; const ctx = tc.getContext("2d");
  const W = tc.width, H = tc.height;
  drawFace(ctx, 0, 0, W, H, spec.kind === "role" || spec.kind === "project" ? 0.55 : 0.4);
  const hasLabel = !!spec.label;
  const midY = hasLabel ? H * 0.42 : H * 0.5;
  const img = spec.logo ? await loadImage(base + spec.logo) : null;
  if (img) {
    const crop = spec.crop || [0, 0, img.naturalWidth, img.naturalHeight];
    const box = hasLabel ? 0.52 : 0.66;
    if (spec.tile) {
      // a dark mark on a black key would vanish: it sits on a light tile
      const tw = W * 0.74, th = H * (hasLabel ? 0.56 : 0.7);
      ctx.fillStyle = "#eef1ee"; roundRect(ctx, (W - tw) / 2, midY - th / 2, tw, th, H * 0.08); ctx.fill();
    }
    const s = Math.min((W * box) / crop[2], (H * box) / crop[3]);
    const dw = crop[2] * s, dh = crop[3] * s;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, crop[0], crop[1], crop[2], crop[3], (W - dw) / 2, midY - dh / 2, dw, dh);
  } else if (spec.icon) {
    ctx.save(); ctx.translate(W / 2, midY);
    const s = Math.min(W, H) * (hasLabel ? 0.0175 : 0.022); ctx.scale(s, s); ctx.translate(-12, -12);
    ctx.strokeStyle = "#9fd2b8"; ctx.lineWidth = 1.6; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.stroke(new Path2D(spec.icon)); ctx.restore();
  } else if (spec.mark) {
    ctx.fillStyle = "#e8f0ec";
    ctx.font = "800 " + Math.round(H * (spec.mark.length > 2 ? 0.24 : 0.34)) + "px " + FONT; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(spec.mark, W / 2, midY);
  }
  if (hasLabel) {
    ctx.fillStyle = "rgba(159,210,184,0.95)";
    let size = Math.round(H * 0.13);
    ctx.font = "600 " + size + "px " + FONT;
    while (ctx.measureText(spec.label).width > W * 0.86 && size > 10) { size -= 2; ctx.font = "600 " + size + "px " + FONT; }
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.fillText(spec.label, W / 2, H * 0.86);
  }
  e.tex.needsUpdate = true;
}

/* the monitor: the owner's name, then whatever the keyboard is on */
function drawScreen(ctx, c, s) {
  const W = c.width, H = c.height;
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W * 0.72, H * 0.3, 0, W * 0.72, H * 0.3, H * 0.9);
  g.addColorStop(0, "rgba(121,179,151,0.16)"); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(121,179,151,0.35)"; ctx.lineWidth = 3; ctx.strokeRect(40, 40, W - 80, H - 80);
  ctx.textBaseline = "top"; ctx.textAlign = "left";
  ctx.fillStyle = "#79b397"; ctx.font = "600 34px " + FONT;
  ctx.fillText((s.kicker || "AI product manager").toUpperCase(), 110, 170);
  ctx.fillStyle = "#f5f5f7"; ctx.font = "700 " + (s.big ? 118 : 96) + "px " + FONT;
  wrap(ctx, s.title || "Avinash Garudapalli", 110, 228, W - 220, s.big ? 128 : 106, 2);
  ctx.fillStyle = "rgba(220,230,224,0.75)"; ctx.font = "400 40px " + FONT;
  wrap(ctx, s.sub || "", 110, H - 250, W - 220, 54, 2);
  if (s.of) {
    for (let i = 0; i < s.of; i++) {
      ctx.fillStyle = i <= s.at ? "#79b397" : "rgba(220,230,224,0.16)";
      ctx.fillRect(110 + i * ((W - 220) / s.of), H - 120, (W - 220) / s.of - 10, 6);
    }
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
