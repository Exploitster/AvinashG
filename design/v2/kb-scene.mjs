/*
 * The v2 homepage scene: a laptop on a desk, a full-size low-profile
 * keyboard in front of it, and the owner's hands. Scrolling moves the camera
 * from the desk down onto the keyboard; each step of the career lights a key
 * and the right hand presses it.
 *
 * Bundled with three.js by scripts/build-site.mjs, through scene.mjs, into
 * docs/vendor/v2-scene.js (global V2Scene). The page owns the content and the scroll; this module only
 * draws, and reports which key is under the pointer or was picked.
 *
 * Units are metres, so the hand model (WebXR generic hand, MIT, Amazon 2019)
 * and the keyboard share a scale: a key pitch is 19 mm, as on a real board.
 */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Group, Mesh, MeshStandardMaterial,
  MeshPhysicalMaterial, PlaneGeometry, CylinderGeometry, CanvasTexture,
  SRGBColorSpace, ACESFilmicToneMapping, PCFShadowMap, DirectionalLight, PointLight,
  HemisphereLight, PMREMGenerator, Vector3, Vector2, Raycaster, MathUtils, RepeatWrapping,
  LinearMipmapLinearFilter, CircleGeometry, Fog, SpotLight, Matrix4, Quaternion, MeshBasicMaterial, SphereGeometry
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { teardown } from "./teardown.mjs";
import { loadHands, rig, pose, blendPose, tipOffset, palmOffset, RELAXED, ON_MOUSE, pointing } from "./hands.mjs";

const U = 0.019;          // key pitch
const CAP = 0.0172;       // 1u cap width at the base
const CAP_H = 0.0058;     // cap height
const BODY_Y = 0.0105;    // top of the keyboard deck
const ROW_GAP_FN = 0.32;  // extra gap under the function row, in units

/* ---------- keyboard layout: [code, legend, width] per row ---------- */
const MAIN = [
  [["Escape", "esc", 1], ["F1", "F1", 1], ["F2", "F2", 1], ["F3", "F3", 1], ["F4", "F4", 1], ["F5", "F5", 1], ["F6", "F6", 1],
   ["F7", "F7", 1], ["F8", "F8", 1], ["F9", "F9", 1], ["F10", "F10", 1], ["F11", "F11", 1], ["F12", "F12", 1], ["Eject", "⏏", 2]],
  [["Backquote", "`", 1], ["Digit1", "1", 1], ["Digit2", "2", 1], ["Digit3", "3", 1], ["Digit4", "4", 1], ["Digit5", "5", 1],
   ["Digit6", "6", 1], ["Digit7", "7", 1], ["Digit8", "8", 1], ["Digit9", "9", 1], ["Digit0", "0", 1], ["Minus", "-", 1],
   ["Equal", "=", 1], ["Backspace", "delete", 2]],
  [["Tab", "tab", 1.5], ["KeyQ", "Q", 1], ["KeyW", "W", 1], ["KeyE", "E", 1], ["KeyR", "R", 1], ["KeyT", "T", 1], ["KeyY", "Y", 1],
   ["KeyU", "U", 1], ["KeyI", "I", 1], ["KeyO", "O", 1], ["KeyP", "P", 1], ["BracketLeft", "[", 1], ["BracketRight", "]", 1],
   ["Backslash", "\\", 1.5]],
  [["CapsLock", "caps", 1.75], ["KeyA", "A", 1], ["KeyS", "S", 1], ["KeyD", "D", 1], ["KeyF", "F", 1], ["KeyG", "G", 1],
   ["KeyH", "H", 1], ["KeyJ", "J", 1], ["KeyK", "K", 1], ["KeyL", "L", 1], ["Semicolon", ";", 1], ["Quote", "'", 1],
   ["Enter", "return", 2.25]],
  [["ShiftLeft", "shift", 2.25], ["KeyZ", "Z", 1], ["KeyX", "X", 1], ["KeyC", "C", 1], ["KeyV", "V", 1], ["KeyB", "B", 1],
   ["KeyN", "N", 1], ["KeyM", "M", 1], ["Comma", ",", 1], ["Period", ".", 1], ["Slash", "/", 1], ["ShiftRight", "shift", 2.75]],
  [["ControlLeft", "ctrl", 1.25], ["Fn", "fn", 1.25], ["AltLeft", "opt", 1.25], ["MetaLeft", "cmd", 1.25], ["Space", "", 6.25],
   ["MetaRight", "cmd", 1.25], ["AltRight", "opt", 1.25], ["ControlRight", "ctrl", 1.25]]
];
/* navigation column and number pad: [code, legend, x, row, w, h] in units */
const SIDE = [
  ["PrintScreen", "prt", 15.5, 0], ["ScrollLock", "scr", 16.5, 0], ["Pause", "pse", 17.5, 0],
  ["Insert", "ins", 15.5, 1], ["Home", "home", 16.5, 1], ["PageUp", "pg up", 17.5, 1],
  ["Delete", "del", 15.5, 2], ["End", "end", 16.5, 2], ["PageDown", "pg dn", 17.5, 2],
  ["ArrowUp", "▲", 16.5, 4], ["ArrowLeft", "◀", 15.5, 5], ["ArrowDown", "▼", 16.5, 5], ["ArrowRight", "▶", 17.5, 5],
  ["Calc", "calc", 19, 0], ["Lock", "lock", 20, 0], ["Shot", "shot", 21, 0], ["Mute", "mute", 22, 0],
  ["NumLock", "clear", 19, 1], ["NumpadDivide", "/", 20, 1], ["NumpadMultiply", "*", 21, 1], ["NumpadSubtract", "-", 22, 1],
  ["Numpad7", "7", 19, 2], ["Numpad8", "8", 20, 2], ["Numpad9", "9", 21, 2], ["NumpadAdd", "+", 22, 2, 1, 2],
  ["Numpad4", "4", 19, 3], ["Numpad5", "5", 20, 3], ["Numpad6", "6", 21, 3],
  ["Numpad1", "1", 19, 4], ["Numpad2", "2", 20, 4], ["Numpad3", "3", 21, 4], ["NumpadEnter", "enter", 22, 4, 1, 2],
  ["Numpad0", "0", 19, 5, 2, 1], ["NumpadDecimal", ".", 21, 5]
];
const BOARD_U = 23;  // total width in units

function layout() {
  const keys = [];
  MAIN.forEach((row, r) => {
    let x = 0;
    row.forEach(([code, legend, w]) => { keys.push({ code, legend, x: x + w / 2, row: r, w, h: 1 }); x += w; });
  });
  SIDE.forEach(([code, legend, x, r, w = 1, h = 1]) => keys.push({ code, legend, x: x + w / 2, row: r + (h - 1) / 2, w, h }));
  for (const k of keys) {
    k.px = (k.x - BOARD_U / 2) * U;
    const rowY = k.row + (k.row >= 0.5 ? ROW_GAP_FN : 0);
    k.pz = (rowY - 2.9) * U;
  }
  return keys;
}

/* ---------- canvas helpers ---------- */
function canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
const FONT = '"Inter", "Helvetica Neue", Arial, system-ui, sans-serif';

function drawCap(ctx, x, y, w, h, opts) {
  // cap face, legend top-left (letters) or centred (words)
  ctx.fillStyle = opts.face;
  ctx.fillRect(x, y, w, h);
  const g = ctx.createRadialGradient(x + w * 0.5, y + h * 0.42, 0, x + w * 0.5, y + h * 0.5, Math.max(w, h) * 0.7);
  g.addColorStop(0, "rgba(255,255,255,0.05)"); g.addColorStop(1, "rgba(0,0,0,0.10)");
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  if (!opts.legend) return;
  ctx.fillStyle = opts.ink;
  const single = opts.legend.length <= 2;
  const size = single ? h * 0.34 : h * 0.19;
  ctx.font = (single ? "500 " : "500 ") + Math.round(size) + "px " + FONT;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  ctx.fillText(opts.legend, x + h * 0.16, y + h * 0.14);
}

/* ---------- the module ---------- */
export async function mount(opts) {
  const { canvas: el, keys: special = [], base = "", onHover = () => {}, onPick = () => {} } = opts;
  const renderer = new WebGLRenderer({ canvas: el, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxDpr || 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  scene.background = new Color(0x050605);
  scene.fog = new Fog(0x050605, 1.4, 3.2);
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.32;

  const camera = new PerspectiveCamera(32, 1, 0.01, 10);

  /* lights: a warm desk lamp, the cool glow of the screen, a soft sky */
  scene.add(new HemisphereLight(0xbfd8cc, 0x0b0c0a, 0.35));
  const lamp = new SpotLight(0xfff1e2, 13, 3, 0.62, 0.6, 1.6);
  lamp.position.set(-0.55, 0.9, 0.15); lamp.target.position.set(0.02, 0, -0.02);
  lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.bias = -0.0002; lamp.shadow.radius = 4;
  lamp.shadow.camera.near = 0.2; lamp.shadow.camera.far = 2.2;
  scene.add(lamp, lamp.target);
  const fill = new DirectionalLight(0xcfe6dc, 0.55); fill.position.set(0.6, 0.7, 0.9); scene.add(fill);
  const screenGlow = new PointLight(0x9fd8bf, 0.5, 0.9, 1.8); screenGlow.position.set(0, 0.2, -0.2); scene.add(screenGlow);

  /* desk: dark oak with a felt desk mat */
  const desk = new Mesh(new PlaneGeometry(3, 2), new MeshStandardMaterial({ map: woodTexture(), roughness: 0.62, metalness: 0 }));
  desk.rotation.x = -Math.PI / 2; desk.receiveShadow = true; scene.add(desk);
  const mat = new Mesh(new RoundedBoxGeometry(0.84, 0.003, 0.36, 2, 0.012), new MeshStandardMaterial({ color: 0x1b1d1c, roughness: 0.95, map: feltTexture() }));
  mat.position.set(0.08, 0.0015, 0.02); mat.receiveShadow = true; scene.add(mat);

  /* ---------- keyboard ---------- */
  const board = new Group(); scene.add(board);
  const deckW = BOARD_U * U + 0.018, deckD = (6 + ROW_GAP_FN) * U + 0.02;
  const deck = new Mesh(new RoundedBoxGeometry(deckW, BODY_Y, deckD, 4, 0.006),
    new MeshPhysicalMaterial({ color: 0x2a2c2f, metalness: 0.55, roughness: 0.38, clearcoat: 0.2 }));
  deck.position.set(0, BODY_Y / 2, 0); deck.castShadow = true; deck.receiveShadow = true; board.add(deck);
  // the recess the keys sit in
  const well = new Mesh(new PlaneGeometry(deckW - 0.008, deckD - 0.008), new MeshStandardMaterial({ color: 0x121314, roughness: 0.9 }));
  well.rotation.x = -Math.PI / 2; well.position.y = BODY_Y + 0.0002; board.add(well);

  const keys = layout();
  const byCode = {};
  keys.forEach((k) => { byCode[k.code] = k; });
  const specialByCode = {};
  special.forEach((s) => { specialByCode[s.code] = s; });

  // plain caps: one merged mesh, legends from a shared atlas
  const atlas = canvas(2048, 1024); const actx = atlas.getContext("2d");
  actx.fillStyle = "#2b2d30"; actx.fillRect(0, 0, 2048, 1024);
  let ax = 0, ay = 0; const CELL = 112;
  const capGeoms = [], topGeoms = [];
  const capMat = new MeshPhysicalMaterial({ color: 0x2b2d30, roughness: 0.55, metalness: 0.0, clearcoat: 0.08, clearcoatRoughness: 0.6 });
  const pickables = [];
  const specialMeshes = {};
  const loads = [];

  for (const k of keys) {
    const w = CAP + (k.w - 1) * U, d = CAP + (k.h - 1) * U;
    const spec = specialByCode[k.code];
    const capGeo = new RoundedBoxGeometry(w, CAP_H, d, 3, 0.0024);
    if (!spec) {
      capGeo.translate(k.px, BODY_Y + CAP_H / 2, k.pz);
      capGeoms.push(capGeo);
      // legend cell in the atlas
      const cw = Math.round(CELL * k.w * 0.92), ch = Math.round(CELL * k.h * 0.92);
      if (ax + cw > 2048) { ax = 0; ay += CELL * 2; }
      drawCap(actx, ax, ay, cw, ch, { face: "#2b2d30", ink: "rgba(232,236,233,0.86)", legend: k.legend });
      const top = new PlaneGeometry(w - 0.0036, d - 0.0036);
      top.rotateX(-Math.PI / 2);
      top.translate(k.px, BODY_Y + CAP_H + 0.00006, k.pz);
      const uv = top.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, (ax + uv.getX(i) * cw) / 2048, 1 - (ay + (1 - uv.getY(i)) * ch) / 1024);
      }
      topGeoms.push(top);
      ax += cw + 6;
    } else {
      // a key that means something gets its own mesh, its own face and can move
      const g = new Group(); g.position.set(k.px, BODY_Y, k.pz);
      const faceCol = spec.dark ? 0x0c0c0c : (spec.kind === "role" ? 0xe9ebe8 : 0x2b2d30);
      const cm = new MeshPhysicalMaterial({ color: faceCol, roughness: 0.5, clearcoat: 0.15, clearcoatRoughness: 0.5,
        emissive: new Color(0x79b397), emissiveIntensity: 0 });
      const cap = new Mesh(capGeo, cm); cap.position.y = CAP_H / 2; cap.castShadow = true; cap.receiveShadow = true;
      g.add(cap);
      const tc = canvas(Math.round(256 * k.w), Math.round(256 * k.h));
      const tex = new CanvasTexture(tc); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 8;
      const top = new Mesh(new PlaneGeometry(w - 0.0036, d - 0.0036), new MeshStandardMaterial({ map: tex, roughness: 0.5, emissiveMap: tex, emissive: new Color(0xffffff), emissiveIntensity: 0 }));
      top.rotation.x = -Math.PI / 2; top.position.y = CAP_H + 0.00006; g.add(top);
      // backlight ring under the cap: off, soft, or lit
      const ring = new Mesh(new PlaneGeometry(w + 0.0028, d + 0.0028), new MeshStandardMaterial({ color: 0x000000, emissive: new Color(0x79b397), emissiveIntensity: 0.0, transparent: true, opacity: 0.0 }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.0004; g.add(ring);
      board.add(g);
      const entry = { key: k, spec, group: g, cap, top, ring, tc, tex, press: 0, lit: 0, hover: 0, litTarget: 0 };
      specialMeshes[spec.id] = entry;
      cap.userData.id = spec.id; top.userData.id = spec.id;
      pickables.push(cap, top);
      loads.push(paintSpecial(entry, base));
    }
  }
  const atlasTex = new CanvasTexture(atlas); atlasTex.colorSpace = SRGBColorSpace; atlasTex.anisotropy = 8;
  atlasTex.minFilter = LinearMipmapLinearFilter;
  const caps = new Mesh(mergeGeometries(capGeoms), capMat); caps.castShadow = true; caps.receiveShadow = true; board.add(caps);
  const tops = new Mesh(mergeGeometries(topGeoms), new MeshStandardMaterial({ map: atlasTex, roughness: 0.55 })); board.add(tops);

  /* ---------- laptop, on a stand behind the keyboard ---------- */
  const alu = new MeshPhysicalMaterial({ color: 0x9a9ea3, metalness: 0.9, roughness: 0.32, clearcoat: 0.3 });
  const darkAlu = new MeshPhysicalMaterial({ color: 0x3a3d41, metalness: 0.85, roughness: 0.4 });
  const laptop = new Group(); laptop.position.set(0.02, 0, -0.3); scene.add(laptop);
  const lapBase = new Group(); lapBase.position.set(0, 0.0065, 0); laptop.add(lapBase);
  const feet = new Mesh(new RoundedBoxGeometry(0.29, 0.002, 0.2, 2, 0.001), new MeshStandardMaterial({ color: 0x111111, roughness: 0.9 }));
  feet.position.y = -0.0058; lapBase.add(feet);
  const baseBody = new Mesh(new RoundedBoxGeometry(0.312, 0.012, 0.218, 4, 0.006), alu); baseBody.castShadow = true; baseBody.receiveShadow = true; lapBase.add(baseBody);
  const lapKeys = new Mesh(new PlaneGeometry(0.27, 0.1), new MeshStandardMaterial({ color: 0x111214, roughness: 0.85 }));
  lapKeys.rotation.x = -Math.PI / 2; lapKeys.position.set(0, 0.0062, -0.03); lapBase.add(lapKeys);
  const pad = new Mesh(new PlaneGeometry(0.12, 0.072), new MeshPhysicalMaterial({ color: 0x8d9196, metalness: 0.7, roughness: 0.25 }));
  pad.rotation.x = -Math.PI / 2; pad.position.set(0, 0.0062, 0.06); lapBase.add(pad);
  const lid = new Group(); lid.position.set(0, 0.006, -0.108); lid.rotation.x = -0.3; lapBase.add(lid);
  const lidBody = new Mesh(new RoundedBoxGeometry(0.312, 0.21, 0.007, 4, 0.0035), alu); lidBody.position.set(0, 0.105, -0.0035); lidBody.castShadow = true; lid.add(lidBody);
  const bezel = new Mesh(new PlaneGeometry(0.304, 0.202), new MeshStandardMaterial({ color: 0x050505, roughness: 0.2, metalness: 0.2 }));
  bezel.position.set(0, 0.105, 0.0002); lid.add(bezel);
  const sc = canvas(1280, 820); const scx = sc.getContext("2d");
  const screenTex = new CanvasTexture(sc); screenTex.colorSpace = SRGBColorSpace; screenTex.anisotropy = 8;
  const screen = new Mesh(new PlaneGeometry(0.292, 0.187), new MeshBasicMaterial({ map: screenTex }));
  screen.position.set(0, 0.106, 0.0004); lid.add(screen);
  screenGlow.position.set(0.02, 0.2, -0.22);

  /* mouse and a mug, so the desk reads as somebody's */
  const mouse = new Mesh(new RoundedBoxGeometry(0.064, 0.028, 0.115, 6, 0.014), new MeshPhysicalMaterial({ color: 0x2b2d30, roughness: 0.45, clearcoat: 0.25 }));
  mouse.scale.set(1, 1, 1); mouse.position.set(0.33, 0.014, 0.06); mouse.castShadow = true; scene.add(mouse);
  const mug = new Group(); mug.position.set(-0.36, 0, -0.16); scene.add(mug);
  const mugBody = new Mesh(new CylinderGeometry(0.04, 0.037, 0.095, 40, 1, true), new MeshPhysicalMaterial({ color: 0xe8e4dc, roughness: 0.3, clearcoat: 0.6, side: 2 }));
  mugBody.position.y = 0.0475; mugBody.castShadow = true; mug.add(mugBody);
  const coffee = new Mesh(new CircleGeometry(0.037, 40), new MeshStandardMaterial({ color: 0x2a160b, roughness: 0.15 }));
  coffee.rotation.x = -Math.PI / 2; coffee.position.y = 0.082; mug.add(coffee);
  const mugBottom = new Mesh(new CircleGeometry(0.037, 40), mugBody.material); mugBottom.rotation.x = -Math.PI / 2; mugBottom.position.y = 0.001; mug.add(mugBottom);

  /* ---------- hands ---------- */
  const skin = new MeshPhysicalMaterial({ color: 0x5c3a29, roughness: 0.6, metalness: 0, sheen: 0.35, sheenRoughness: 0.55, sheenColor: new Color(0xc07a5c), clearcoat: 0.05, clearcoatRoughness: 0.6 });
  const sleeveMat = new MeshStandardMaterial({ color: 0x1d2122, roughness: 0.92, map: knitTexture() });
  const [rightG, leftG] = await loadHands(base);
  const right = rig(rightG.scene, skin, sleeveMat, 1);
  const left = rig(leftG.scene, skin, sleeveMat, -1);
  scene.add(right.root, left.root);
  // where each hand's palm sits, measured from the posed skeleton
  // the left hand lies on the desk, left of the board; the right rests on the
  // mouse until there is a key to press
  pose(left, RELAXED);
  const restLeft = new Vector3(-0.315, 0.017, 0.075).sub(palmOffset(left));
  left.root.position.copy(restLeft);
  pose(right, ON_MOUSE);
  const restRight = new Vector3(mouse.position.x, 0.04, mouse.position.z + 0.012).sub(palmOffset(right));
  right.root.position.copy(restRight);
  pose(right, pointing(0));
  const pressOff = tipOffset(right, new Vector3());
  pose(right, ON_MOUSE);
  const handTarget = restRight.clone();
  const handPos = restRight.clone();
  let point = 0;            // 0: hand on the mouse, 1: index finger out
  await Promise.all(loads);

  /* ---------- state ---------- */
  let view = 0;                 // 0: the desk, 1: the keyboard
  let focusX = 0;               // where the camera centres along the board (phones)
  let followKey = null;
  let hovered = null;
  let active = null;            // the checkpoint key
  let pressQueue = null;        // a key the hand should press when it arrives
  let pressT = -1;
  let width = 1, height = 1;
  let needsFrame = true, running = false, visible = true, disposed = false;
  // after anything moves, the left hand breathes for a few seconds, then the
  // scene stops drawing until the next scroll, hover or press
  const IDLE_MS = 4000;
  let lastMove = 0;
  const raycaster = new Raycaster(); const pointer = new Vector2();

  function setScreen(s) {
    drawScreen(scx, sc, s || {});
    screenTex.needsUpdate = true; needsFrame = true;
  }
  setScreen(opts.screen);

  function resize() {
    const r = el.getBoundingClientRect();
    width = Math.max(1, Math.round(r.width)); height = Math.max(1, Math.round(r.height));
    renderer.setSize(width, height, false);
    camera.aspect = width / height; camera.updateProjectionMatrix();
    needsFrame = true;
  }
  resize();

  function keyWorld(id) {
    const e = specialMeshes[id]; if (!e) return null;
    return new Vector3(e.key.px, BODY_Y + CAP_H, e.key.pz);
  }

  /* camera: from behind the chair, over the desk, down onto the board */
  const camA = new Vector3(), camB = new Vector3(), lookA = new Vector3(), lookB = new Vector3();
  const camPos = new Vector3(), camLook = new Vector3();
  let camInit = false;
  function cameraFor(out, look) {
    const aspect = width / height;
    const narrow = aspect < 0.95;
    // desk shot
    camA.set(0.03, narrow ? 0.78 : 0.5, narrow ? 1.42 : 0.82); lookA.set(0.02, narrow ? 0.17 : 0.1, narrow ? -0.08 : -0.12);
    // keyboard shot: on a wide screen the board sits right of centre, clear
    // of the card on the left; on a phone a 20 cm window follows the key
    const vfov = MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
    const wide = aspect > 1.25;
    const want = narrow ? 0.2 : deckW * (wide ? 1.34 : 1.16);
    const dist = Math.max(0.28, (want / 2) / Math.tan(hfov / 2));
    const fx = narrow ? MathUtils.clamp(focusX, -deckW / 2 + want / 2, deckW / 2 - want / 2) : (wide ? -want * 0.12 : 0);
    const tilt = 0.94;
    camB.set(fx, dist * Math.sin(tilt) + 0.01, dist * Math.cos(tilt) + 0.03);
    lookB.set(fx, 0.006, narrow ? -0.018 : 0.022);
    const t = ease(view);
    out.lerpVectors(camA, camB, t); look.lerpVectors(lookA, lookB, t);
  }

  function frame(now) {
    if (disposed) return;
    running = false;
    const dt = Math.min(0.05, (now - (frame.last || now)) / 1000); frame.last = now;
    let moving = false;

    // camera eases towards where it should be
    const goalPos = new Vector3(), goalLook = new Vector3();
    cameraFor(goalPos, goalLook);
    if (!camInit) { camPos.copy(goalPos); camLook.copy(goalLook); camInit = true; }
    const ck = 1 - Math.pow(0.0008, dt);
    if (camPos.distanceTo(goalPos) > 1e-4 || camLook.distanceTo(goalLook) > 1e-4) moving = true;
    camPos.lerp(goalPos, ck); camLook.lerp(goalLook, ck);
    camera.position.copy(camPos); camera.lookAt(camLook);

    // right hand glides to its key in a low arc, then presses
    const hk = 1 - Math.pow(0.0009, dt);
    const dist = handPos.distanceTo(handTarget);
    if (dist > 0.0003) moving = true;
    handPos.lerp(handTarget, hk);
    const wantPoint = pressQueue || active ? 1 : 0;
    point += (wantPoint - point) * (1 - Math.pow(0.002, dt));
    if (Math.abs(wantPoint - point) > 0.002) moving = true;
    let dip = 0;
    if (pressQueue && dist < 0.003 && pressT < 0) { pressT = 0; }
    if (pressT >= 0) {
      pressT += dt / 0.36;
      const s = Math.sin(Math.min(1, pressT) * Math.PI);
      dip = s;
      const e = specialMeshes[pressQueue];
      if (e) e.press = Math.min(1, s * 1.6);
      if (pressT >= 1) { pressT = -1; if (e) e.press = 0; pressQueue = null; }
      moving = true;
    }
    right.root.position.copy(handPos);
    right.root.position.y += Math.min(1, dist / 0.05) * 0.03 - dip * 0.0062;
    pose(right, blendPose(ON_MOUSE, pointing(dip), point));
    if (moving) lastMove = now;
    left.root.position.y = restLeft.y + Math.sin(now / 1400) * 0.0008;

    for (const id in specialMeshes) {
      const e = specialMeshes[id];
      const wantLit = id === active ? 1 : (id === hovered ? 0.65 : 0.12);
      e.lit += (wantLit - e.lit) * (1 - Math.pow(0.002, dt));
      if (Math.abs(wantLit - e.lit) > 0.002) moving = true;
      e.group.position.y = BODY_Y - e.press * 0.003;
      e.ring.material.opacity = e.lit;
      e.ring.material.emissiveIntensity = 1.4 * e.lit;
      e.cap.material.emissiveIntensity = 0.06 * e.lit;
      e.top.material.emissiveIntensity = (e.spec.dark ? 0.25 : 0.06) + 0.22 * e.lit;
    }
    renderer.render(scene, camera);
    needsFrame = false;
    if (visible && (moving || now - lastMove < IDLE_MS)) schedule(moving);
  }
  let idleTimer = 0;
  function schedule(fast) {
    if (running || disposed || !visible) return;
    if (fast || needsFrame) { running = true; requestAnimationFrame(frame); return; }
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { if (!running) { running = true; requestAnimationFrame(frame); } }, 90);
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
    if (e.pointerType === "touch") return;
    const id = pick(e.clientX, e.clientY);
    if (id !== hovered) { hovered = id; el.style.cursor = id ? "pointer" : ""; onHover(id, e); wake(); }
  }
  function onLeave() { if (hovered) { hovered = null; el.style.cursor = ""; onHover(null); wake(); } }
  let downAt = null;
  function onDown(e) { downAt = { x: e.clientX, y: e.clientY, t: performance.now() }; }
  function onUp(e) {
    if (!downAt) return;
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

  const io = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) wake();
  });
  io.observe(el);
  function onVisibility() { if (!document.hidden) wake(); }
  document.addEventListener("visibilitychange", onVisibility);
  wake();

  return {
    /* 0: the desk, 1: the keyboard */
    setView(v) { if (Math.abs(v - view) > 1e-4) { view = MathUtils.clamp(v, 0, 1); wake(); } },
    /* the checkpoint key: lit, and the hand goes to it */
    setActive(id, press) {
      if (id === active && !press) return;
      active = id;
      const p = id ? keyWorld(id) : null;
      if (p) {
        handTarget.copy(p).add(new Vector3(0, 0.0068, 0.004)).sub(pressOff);
        focusX = p.x;
        if (press !== false) pressQueue = id;
      } else {
        handTarget.copy(restRight);
        focusX = 0;
      }
      wake();
    },
    /* a press without moving the checkpoint, for hover-free taps */
    press(id) {
      const p = keyWorld(id); if (!p) return;
      handTarget.copy(p).add(new Vector3(0, 0.0068, 0.004)).sub(pressOff); focusX = p.x; pressQueue = id; wake();
    },
    setScreen,
    /* which lit key is under a point, in client pixels (used by the QA) */
    pickAt(x, y) { return pick(x, y); },
    /* where a key is on screen, in CSS pixels relative to the canvas */
    screenOf(id) {
      const p = keyWorld(id); if (!p) return null;
      p.project(camera);
      return { x: (p.x + 1) / 2 * width, y: (1 - p.y) / 2 * height };
    },
    resize() { resize(); wake(); },
    destroy() {
      disposed = true; io.disconnect(); clearTimeout(idleTimer);
      document.removeEventListener("visibilitychange", onVisibility);
      el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown); el.removeEventListener("pointerup", onUp);
      teardown(renderer, scene, [pmrem]);
    }
  };
}

function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

/* ---------- textures ---------- */
function noiseCanvas(w, h, base, spread, streak) {
  const c = canvas(w, h); const ctx = c.getContext("2d");
  const img = ctx.createImageData(w, h); const d = img.data;
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let y = 0; y < h; y++) {
    const band = streak ? Math.sin(y * 0.09 + Math.sin(y * 0.013) * 6) * 0.5 + 0.5 : 0;
    for (let x = 0; x < w; x++) {
      const n = (rand() - 0.5) * spread + band * (streak || 0);
      const i = (y * w + x) * 4;
      d[i] = base[0] + n; d[i + 1] = base[1] + n * 0.8; d[i + 2] = base[2] + n * 0.6; d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}
function woodTexture() {
  const t = new CanvasTexture(noiseCanvas(512, 512, [44, 31, 22], 10, 16));
  t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(3, 2);
  return t;
}
function feltTexture() {
  const t = new CanvasTexture(noiseCanvas(256, 256, [30, 32, 31], 14, 0));
  t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(6, 3);
  return t;
}
function knitTexture() {
  const c = canvas(128, 128); const ctx = c.getContext("2d");
  ctx.fillStyle = "#1d2122"; ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  for (let x = 0; x < 128; x += 4) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 128); ctx.stroke(); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(8, 4); t.colorSpace = SRGBColorSpace;
  return t;
}

/* ---------- key faces ---------- */
function loadImage(src) {
  return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
}
async function paintSpecial(e, base) {
  const { tc, spec, key } = e; const ctx = tc.getContext("2d");
  const W = tc.width, H = tc.height;
  const dark = spec.dark || spec.kind !== "role";
  ctx.fillStyle = spec.dark ? "#0c0c0c" : (spec.kind === "role" ? "#eceeeb" : "#2b2d30");
  ctx.fillRect(0, 0, W, H);
  const ink = dark ? "rgba(236,240,237,0.92)" : "rgba(20,22,21,0.82)";
  // the physical key, small, top-left: it is still a keyboard
  if (key.legend && spec.kind !== "action") {
    ctx.fillStyle = ink; ctx.font = "600 " + Math.round(H * 0.15) + "px " + FONT; ctx.textBaseline = "top";
    ctx.fillText(key.legend, H * 0.09, H * 0.08);
  }
  const img = spec.logo ? await loadImage(base + spec.logo) : null;
  if (img) {
    const crop = spec.crop || [0, 0, img.naturalWidth, img.naturalHeight];
    const box = spec.kind === "role" ? 0.62 : 0.58;
    const s = Math.min((W * box) / crop[2], (H * box) / crop[3]);
    const dw = crop[2] * s, dh = crop[3] * s;
    ctx.drawImage(img, crop[0], crop[1], crop[2], crop[3], (W - dw) / 2, (H - dh) / 2 + H * 0.06, dw, dh);
  } else if (spec.icon) {
    ctx.save(); ctx.translate(W / 2, H / 2 + (spec.label ? -H * 0.06 : 0));
    const s = Math.min(W, H) * 0.0105; ctx.scale(s, s); ctx.translate(-12, -12);
    ctx.strokeStyle = spec.kind === "role" ? "#1f6b49" : "#9fd2b8"; ctx.lineWidth = 1.8; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.stroke(new Path2D(spec.icon)); ctx.restore();
  } else if (spec.mark) {
    ctx.fillStyle = spec.kind === "role" ? "#1f2a24" : "#e8ece9";
    ctx.font = "700 " + Math.round(H * 0.3) + "px " + FONT; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(spec.mark, W / 2, H * 0.56); ctx.textAlign = "left";
  }
  if (spec.label) {
    ctx.fillStyle = dark ? "rgba(159,210,184,0.95)" : "rgba(31,107,73,0.95)";
    ctx.font = "600 " + Math.round(H * 0.12) + "px " + FONT; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.fillText(spec.label, W / 2, H * 0.9); ctx.textAlign = "left";
  }
  e.tex.needsUpdate = true;
}

/* the laptop's screen: what the page is saying right now */
function drawScreen(ctx, c, s) {
  const W = c.width, H = c.height;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#0b0f0d"); g.addColorStop(1, "#050706");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(121,179,151,0.10)";
  ctx.beginPath(); ctx.arc(W * 0.78, H * 0.2, H * 0.55, 0, Math.PI * 2); ctx.fill();
  // a window bar
  ctx.fillStyle = "#141917"; ctx.fillRect(0, 0, W, 46);
  ["#ff5f57", "#febc2e", "#28c840"].forEach((col, i) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(30 + i * 26, 23, 8, 0, Math.PI * 2); ctx.fill(); });
  ctx.fillStyle = "rgba(220,230,224,0.5)"; ctx.font = "500 20px " + FONT; ctx.fillText("avinashg.tech", W / 2 - 64, 30);
  ctx.textBaseline = "top";
  ctx.fillStyle = "#79b397"; ctx.font = "600 30px " + FONT;
  ctx.fillText((s.kicker || "AI PRODUCT MANAGER").toUpperCase(), 80, 140);
  ctx.fillStyle = "#eef2ef"; ctx.font = "700 " + (s.big ? 92 : 78) + "px " + FONT;
  wrap(ctx, s.title || "Avinash Garudapalli", 80, 196, W - 160, s.big ? 100 : 88, 3);
  ctx.fillStyle = "rgba(220,230,224,0.72)"; ctx.font = "400 34px " + FONT;
  wrap(ctx, s.sub || "Scroll, or press a key.", 80, H - 230, W - 160, 46, 3);
  // progress dots
  if (s.of) {
    for (let i = 0; i < s.of; i++) {
      ctx.fillStyle = i <= s.at ? "#79b397" : "rgba(220,230,224,0.18)";
      ctx.fillRect(80 + i * 46, H - 70, 34, 6);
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
