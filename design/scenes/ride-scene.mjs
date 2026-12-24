/*
 * The v2 footer ride: the visitor's seat on an adventure bike, on a gravel
 * trail through a mountain valley at golden hour. The page owns the rating
 * (revs, the lock, the wheelie clock) and calls render(state) once a frame;
 * this module only draws.
 *
 * Styled after a tall orange-and-white adventure bike: a wide tapered bar,
 * handguards, a colour dash, a tall screen and a 21-inch spoked front wheel.
 * No maker's name or logo appears anywhere.
 *
 * Units are metres; forward is -z, the rider's eye is near the origin.
 */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Group, Mesh, MeshStandardMaterial, MeshPhysicalMaterial,
  MeshBasicMaterial, PlaneGeometry, CylinderGeometry, TorusGeometry, BoxGeometry, IcosahedronGeometry,
  CanvasTexture, SRGBColorSpace, ACESFilmicToneMapping, PCFShadowMap, DirectionalLight, HemisphereLight,
  PMREMGenerator, Vector3, MathUtils, RepeatWrapping, FogExp2, InstancedMesh, Object3D, CatmullRomCurve3,
  TubeGeometry, BufferGeometry, SphereGeometry, Float32BufferAttribute, DoubleSide, RingGeometry, Quaternion, Euler,
  TextureLoader, BackSide, LinearMipmapLinearFilter
} from "three";
import { teardown } from "./teardown.mjs";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ParametricGeometry } from "three/examples/jsm/geometries/ParametricGeometry.js";
import { Sky } from "three/examples/jsm/objects/Sky.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { loadHands, rig, pose, FINGERS } from "./hands.mjs";

const EYE = new Vector3(0, 1.47, 0.04);
const PIVOT = new Vector3(0, 0.37, 0.62);    // rear contact patch's axle: the wheelie pivots here
const FRONT_AXLE = new Vector3(0, 0.37, -0.95);
const BAR_Y = 1.085, BAR_Z = -0.43, GRIP_X = 0.36;
const ORANGE = 0xff6a00;

export async function mountRide(opts) {
  const { canvas: el, base = "" } = opts;
  const renderer = new WebGLRenderer({ canvas: el, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxDpr || 1.5));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.6;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const camera = new PerspectiveCamera(60, 2, 0.02, 4000);

  /* ---------- sky, sun and light ----------
     A clear Himalayan morning, to match the photograph behind the valley:
     the sun high on the right, a deep blue sky, blue haze in the valley */
  const sun = new Vector3().setFromSphericalCoords(1, MathUtils.degToRad(56), MathUtils.degToRad(212));
  const sky = new Sky(); sky.scale.setScalar(3500);
  const su = sky.material.uniforms;
  su.turbidity.value = 2.2; su.rayleigh.value = 1.15; su.mieCoefficient.value = 0.004; su.mieDirectionalG.value = 0.8;
  su.sunPosition.value.copy(sun);
  scene.add(sky);
  // the far valley is a photograph (CC0, Hampta Pass in Himachal), on a
  // ring round the rider; the near ground is modelled and meets it in haze
  const backdropTex = await new TextureLoader().loadAsync(base + "places/himalaya-trek-backdrop.webp").catch(() => null);
  const backdrop = backdropTex ? backdropRing(backdropTex, renderer) : null;
  if (backdrop) scene.add(backdrop);
  const pmrem = new PMREMGenerator(renderer);
  const envScene = new Scene(); const envSky = new Sky(); envSky.scale.setScalar(100);
  Object.keys(su).forEach((k) => { if (envSky.material.uniforms[k]) envSky.material.uniforms[k].value = su[k].value; });
  envScene.add(envSky);
  if (backdrop) { const envRing = backdrop.clone(); envRing.scale.setScalar(100 / BACKDROP_R * 0.9); envScene.add(envRing); }
  scene.environment = pmrem.fromScene(envScene).texture;
  scene.environmentIntensity = 0.6;
  scene.fog = new FogExp2(0x8a9cb0, 0.00085);

  const sunLight = new DirectionalLight(0xfff1de, 3.1);
  sunLight.position.copy(sun).multiplyScalar(40);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  const sc = sunLight.shadow.camera; sc.left = -1.1; sc.right = 1.1; sc.top = 1.1; sc.bottom = -1.1; sc.near = 20; sc.far = 60;
  sunLight.shadow.bias = -0.0004; sunLight.shadow.radius = 3;
  sunLight.target.position.set(0, 1, -0.4);
  scene.add(sunLight, sunLight.target);
  scene.add(new HemisphereLight(0xaec8ea, 0x6b5a44, 0.8));

  /* ---------- the valley ---------- */
  const world = new Group(); scene.add(world);
  // trail and verges: one strip, its texture scrolls under the bike
  const trailTex = trailTexture(); trailTex.repeat.set(1, 220 / 14);
  const trailMat = new MeshStandardMaterial({ map: trailTex, bumpMap: trailTex, bumpScale: 1.6, roughness: 0.96, envMapIntensity: 0.4 });
  const trail = new Mesh(new PlaneGeometry(14, 220), trailMat);
  trail.rotation.x = -Math.PI / 2; trail.position.set(0, 0, -100); trail.receiveShadow = true; world.add(trail);
  const meadowTex = meadowTexture(); meadowTex.repeat.set(60, 70);
  const meadow = new Mesh(new PlaneGeometry(1600, 1800), new MeshStandardMaterial({ map: meadowTex, roughness: 1, envMapIntensity: 0.3 }));
  meadow.rotation.x = -Math.PI / 2; meadow.position.set(0, -0.02, -880); world.add(meadow);
  world.add(mountains());

  // pines, rocks and marker posts beside the trail; they loop past
  const LOOP = 240;
  const dummy = new Object3D();
  const pineGeo = pineGeometry();
  const pines = new InstancedMesh(pineGeo, new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: DoubleSide, envMapIntensity: 0.35 }), 220);
  const pineData = [];
  const rnd = seeded(11);
  for (let i = 0; i < pines.count; i++) {
    const side = i % 2 ? 1 : -1;
    const x = side * (9 + Math.pow(rnd(), 1.4) * 80);
    pineData.push({ x, z: -rnd() * LOOP, s: 0.75 + rnd() * 0.9, r: rnd() * 6.28 });
    const c = new Color().setHSL(0.37 + rnd() * 0.05, 0.16 + rnd() * 0.08, 0.1 + rnd() * 0.05);
    pines.setColorAt(i, c);
  }
  world.add(pines);
  const rocks = new InstancedMesh(new IcosahedronGeometry(1, 1), new MeshStandardMaterial({ color: 0x8b8378, roughness: 0.95, flatShading: true }), 70);
  const rockData = [];
  for (let i = 0; i < rocks.count; i++) {
    const side = i % 2 ? 1 : -1;
    rockData.push({ x: side * (4.6 + rnd() * 9), z: -rnd() * LOOP, s: 0.12 + Math.pow(rnd(), 3) * 0.9, r: rnd() * 6.28 });
  }
  rocks.receiveShadow = true; world.add(rocks);
  const postGeo = mergeGeometries([
    new CylinderGeometry(0.05, 0.06, 1.1, 8).translate(0, 0.55, 0),
  ]);
  const posts = new InstancedMesh(postGeo, new MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.6 }), 20);
  const reflectors = new InstancedMesh(new BoxGeometry(0.105, 0.16, 0.105).translate(0, 0.95, 0), new MeshStandardMaterial({ color: ORANGE, emissive: ORANGE, emissiveIntensity: 0.25, roughness: 0.3 }), 20);
  const postData = [];
  for (let i = 0; i < posts.count; i++) postData.push({ x: (i % 2 ? 1 : -1) * 3.9, z: -Math.floor(i / 2) * (LOOP / 10) });
  world.add(posts, reflectors);

  /* ---------- the bike: everything the rider can see ---------- */
  const bike = new Group(); scene.add(bike);       // pivots on the rear axle for the wheelie
  const front = new Group(); bike.add(front);      // fork, wheel and bar: the suspension moves these
  const paint = new MeshPhysicalMaterial({ color: ORANGE, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 });
  const white = new MeshPhysicalMaterial({ color: 0xeeeeea, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  const black = new MeshStandardMaterial({ color: 0x141517, roughness: 0.55, metalness: 0.1 });
  const satin = new MeshStandardMaterial({ color: 0x232528, roughness: 0.42, metalness: 0.65 });
  const alloy = new MeshStandardMaterial({ color: 0xb9bec4, roughness: 0.28, metalness: 0.95 });
  const rubber = new MeshStandardMaterial({ color: 0x111111, roughness: 0.92 });
  const shieldPaint = paint.clone(); shieldPaint.side = DoubleSide;
  const anod = new MeshStandardMaterial({ color: 0xff7a1a, roughness: 0.3, metalness: 0.8 });

  // tank: dark centre spine, orange shrouds either side
  const tank = new Mesh(shell((u, v, t) => {
    const z = MathUtils.lerp(0.03, -0.44, u);
    const hw = MathUtils.lerp(0.15, 0.235, Math.pow(u, 0.7));
    const top = MathUtils.lerp(0.935, 1.005, u) - 0.03 * Math.pow(Math.abs(u - 0.55) * 1.6, 2);
    const a = MathUtils.lerp(-0.25, Math.PI + 0.25, v);
    const c = Math.cos(a), s = Math.sin(a);
    t.set(Math.sign(c) * Math.pow(Math.abs(c), 0.55) * hw, top - 0.16 + Math.sign(s) * Math.pow(Math.abs(s), 0.42) * 0.16, z);
  }, 40, 32), black);
  tank.castShadow = true; tank.receiveShadow = true; bike.add(tank);
  for (const side of [-1, 1]) {
    const shroud = new Mesh(shell((u, v, t) => {
      const z = MathUtils.lerp(-0.08, -0.62, u);
      const y = MathUtils.lerp(0.78, 1.1 - 0.05 * u, v);
      const x = side * (MathUtils.lerp(0.2, 0.25 + 0.04 * Math.sin(u * Math.PI), u) + 0.06 * Math.sin(v * Math.PI) * Math.sin(u * Math.PI) + 0.02 * u * v);
      t.set(x, y + 0.04 * u * (1 - v), z);
    }, 24, 12), shieldPaint);
    shroud.castShadow = true; shroud.receiveShadow = true; bike.add(shroud);
    // a white flash along the top edge of each shroud
    const flash = new Mesh(shell((u, v, t) => {
      const z = MathUtils.lerp(-0.2, -0.6, u);
      const x = side * (0.236 + 0.02 * u + 0.012 * v);
      t.set(x + side * 0.004, 1.06 - 0.05 * u + 0.025 * v, z);
    }, 16, 2), white);
    flash.material = flash.material.clone(); flash.material.side = DoubleSide;
    bike.add(flash);
  }
  // fuel cap on the spine
  const cap = new Mesh(new CylinderGeometry(0.045, 0.048, 0.012, 32), satin);
  cap.position.set(0, 0.995, -0.25); cap.rotation.x = -0.12; bike.add(cap);
  const capRing = new Mesh(new TorusGeometry(0.047, 0.004, 8, 40), alloy);
  capRing.rotation.x = Math.PI / 2 - 0.12; capRing.position.copy(cap.position).add(new Vector3(0, 0.006, 0)); bike.add(capRing);

  // cockpit: the dash in its cowl, the screen above, a beak below
  const cowl = new Mesh(shell((u, v, t) => {
    const a = MathUtils.lerp(0.15, Math.PI - 0.15, u);
    const r = MathUtils.lerp(0.25, 0.2, v);
    t.set(Math.cos(a) * r, 1.03 + Math.sin(a) * 0.06 + v * 0.12, -0.54 - v * 0.24 - Math.sin(a) * 0.03);
  }, 30, 10), black);
  cowl.receiveShadow = true; bike.add(cowl);
  const dashTex = new CanvasTexture(canvas(640, 360)); dashTex.colorSpace = SRGBColorSpace; dashTex.anisotropy = 8;
  const dash = new Group(); dash.position.set(0, 1.155, -0.6); dash.rotation.x = -0.62; bike.add(dash);
  const dashBody = new Mesh(new RoundedBoxGeometry(0.205, 0.128, 0.03, 4, 0.01), black); dashBody.position.z = -0.016; dashBody.castShadow = true; dash.add(dashBody);
  const dashFace = new Mesh(new PlaneGeometry(0.182, 0.103), new MeshBasicMaterial({ map: dashTex, toneMapped: false }));
  dashFace.position.z = 0.0002; dash.add(dashFace);
  const dashGlass = new Mesh(new PlaneGeometry(0.186, 0.107), new MeshPhysicalMaterial({ color: 0x000000, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.18, clearcoat: 1 }));
  dashGlass.position.z = 0.001; dash.add(dashGlass);
  const screen = new Mesh(shell((u, v, t) => {
    const hw = MathUtils.lerp(0.2, 0.15, v) * (1 - 0.25 * Math.pow(v, 6));
    const x = (u * 2 - 1) * hw;
    const bulge = 0.045 * (1 - Math.pow(u * 2 - 1, 2));
    t.set(x, MathUtils.lerp(1.19, 1.355, v), MathUtils.lerp(-0.71, -0.82, v) - bulge + 0.02 * v * v);
  }, 24, 16), new MeshPhysicalMaterial({ color: 0x2c3640, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.12, depthWrite: false, side: DoubleSide, clearcoat: 1, envMapIntensity: 0.35 }));
  bike.add(screen);
  const screenEdge = new Mesh(new TubeGeometry(new CatmullRomCurve3([
    new Vector3(-0.112, 1.355, -0.82), new Vector3(0, 1.355, -0.865), new Vector3(0.112, 1.355, -0.82)
  ]), 32, 0.0022, 6), new MeshStandardMaterial({ color: 0x3a4652, transparent: true, opacity: 0.5, roughness: 0.2 }));
  bike.add(screenEdge);
  // screen brackets either side of the dash
  for (const s of [-1, 1]) {
    const br = new Mesh(new BoxGeometry(0.012, 0.09, 0.016), satin);
    br.position.set(s * 0.13, 1.19, -0.7); br.rotation.x = -0.5; bike.add(br);
  }
  // headlight fairing and the beak, seen past the dash and in a wheelie
  const fairing = new Mesh(shell((u, v, t) => {
    const a = MathUtils.lerp(-0.2, Math.PI + 0.2, u);
    const r = MathUtils.lerp(0.22, 0.12, v);
    t.set(Math.cos(a) * r, 1.05 + Math.sin(a) * 0.1 - v * 0.26, -0.72 - v * 0.24);
  }, 30, 10), black);
  fairing.castShadow = true; bike.add(fairing);
  const beak = new Mesh(shell((u, v, t) => {
    const hw = MathUtils.lerp(0.13, 0.06, v);
    const x = (u * 2 - 1) * hw;
    t.set(x, 0.8 - v * 0.08 + 0.03 * (1 - Math.pow(u * 2 - 1, 2)), -0.95 - v * 0.34);
  }, 12, 10), paint);
  bike.add(beak);

  // fork, triple clamp, bar
  const steer = new Group(); front.add(steer);
  const forkDir = new Vector3(0, 1, 0.58).normalize();
  for (const s of [-1, 1]) {
    const tube = cylinderBetween(new Vector3(s * 0.105, FRONT_AXLE.y, FRONT_AXLE.z).addScaledVector(forkDir, 0.08), new Vector3(s * 0.105, 1.02, FRONT_AXLE.z + (1.02 - FRONT_AXLE.y) / forkDir.y * forkDir.z), 0.026, alloy);
    steer.add(tube);
    const lower = cylinderBetween(new Vector3(s * 0.105, FRONT_AXLE.y, FRONT_AXLE.z), new Vector3(s * 0.105, FRONT_AXLE.y, FRONT_AXLE.z).addScaledVector(forkDir, 0.46), 0.031, black);
    steer.add(lower);
    const capTop = new Mesh(new CylinderGeometry(0.024, 0.026, 0.03, 24), anod);
    capTop.position.set(s * 0.105, 1.03, FRONT_AXLE.z + (1.03 - FRONT_AXLE.y) / forkDir.y * forkDir.z); capTop.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), forkDir);
    steer.add(capTop);
  }
  const clampTop = new Mesh(new RoundedBoxGeometry(0.29, 0.022, 0.1, 3, 0.008), satin);
  clampTop.position.set(0, 1.008, -0.53); clampTop.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), forkDir); steer.add(clampTop);
  const riser = new Mesh(new RoundedBoxGeometry(0.11, 0.05, 0.05, 3, 0.01), satin);
  riser.position.set(0, 1.055, -0.49); steer.add(riser);
  const barCurve = new CatmullRomCurve3([
    new Vector3(-GRIP_X - 0.07, BAR_Y + 0.012, BAR_Z + 0.03), new Vector3(-GRIP_X, BAR_Y + 0.006, BAR_Z),
    new Vector3(-0.2, BAR_Y - 0.008, BAR_Z - 0.045), new Vector3(0, BAR_Y - 0.012, BAR_Z - 0.06),
    new Vector3(0.2, BAR_Y - 0.008, BAR_Z - 0.045), new Vector3(GRIP_X, BAR_Y + 0.006, BAR_Z), new Vector3(GRIP_X + 0.07, BAR_Y + 0.012, BAR_Z + 0.03)
  ]);
  const bar = new Mesh(new TubeGeometry(barCurve, 80, 0.0125, 16), satin); bar.castShadow = true; steer.add(bar);
  const barPad = new Mesh(new RoundedBoxGeometry(0.15, 0.03, 0.03, 3, 0.012), black);
  barPad.position.set(0, BAR_Y - 0.008, BAR_Z - 0.06); steer.add(barPad);
  // grips (the right one twists), switch gear, levers, reservoirs, handguards, mirrors
  const grips = {};
  for (const s of [-1, 1]) {
    const axis = new Vector3(s, 0.05, 0.25).normalize();
    const g = new Group(); g.position.set(s * (GRIP_X + 0.005), BAR_Y + 0.007, BAR_Z + 0.002);
    g.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), axis);
    const grip = new Mesh(new CylinderGeometry(0.017, 0.017, 0.13, 24, 1), new MeshStandardMaterial({ map: gripTexture(), roughness: 0.9, color: 0x2a2a2a }));
    g.add(grip);
    steer.add(g); grips[s] = { group: g, axis };
    const sw = new Mesh(new RoundedBoxGeometry(0.05, 0.045, 0.05, 3, 0.01), black);
    sw.position.set(s * (GRIP_X - 0.09), BAR_Y + 0.005, BAR_Z - 0.02); steer.add(sw);
    const perch = new Mesh(new RoundedBoxGeometry(0.035, 0.03, 0.04, 2, 0.008), satin);
    perch.position.set(s * (GRIP_X - 0.13), BAR_Y + 0.002, BAR_Z - 0.03); steer.add(perch);
    const lever = new Mesh(new TubeGeometry(new CatmullRomCurve3([
      new Vector3(s * (GRIP_X - 0.13), BAR_Y + 0.002, BAR_Z - 0.05), new Vector3(s * (GRIP_X - 0.05), BAR_Y + 0.0, BAR_Z - 0.085),
      new Vector3(s * (GRIP_X + 0.05), BAR_Y - 0.004, BAR_Z - 0.075)
    ]), 24, 0.0055, 8), alloy);
    steer.add(lever);
    const res = new Mesh(new RoundedBoxGeometry(0.04, 0.03, 0.035, 2, 0.006), s > 0 ? black : satin);
    res.position.set(s * (GRIP_X - 0.15), BAR_Y + 0.04, BAR_Z - 0.01); steer.add(res);
    // handguard: an alloy bow from the clamp round to the bar end, and an
    // orange plastic shield on it, in front of the knuckles
    const bow = new CatmullRomCurve3([
      new Vector3(s * (GRIP_X - 0.11), BAR_Y - 0.004, BAR_Z - 0.035), new Vector3(s * (GRIP_X - 0.06), BAR_Y + 0.004, BAR_Z - 0.125),
      new Vector3(s * (GRIP_X + 0.04), BAR_Y + 0.006, BAR_Z - 0.135), new Vector3(s * (GRIP_X + 0.085), BAR_Y + 0.008, BAR_Z - 0.06),
      new Vector3(s * (GRIP_X + 0.075), BAR_Y + 0.008, BAR_Z + 0.025)
    ]);
    steer.add(new Mesh(new TubeGeometry(bow, 40, 0.0065, 8), satin));
    const shieldMat = shieldPaint;
    const guard = new Mesh(shell((u, v, t) => {
      const q = bow.getPoint(MathUtils.lerp(0.08, 0.86, u));
      const h = (v - 0.3) * 0.105 * (0.75 + 0.25 * Math.sin(u * Math.PI));
      t.set(q.x, q.y + h, q.z + 0.022 * v * v - 0.004);
    }, 24, 8), shieldMat);
    guard.castShadow = true; steer.add(guard);
    const endCap = new Mesh(new CylinderGeometry(0.016, 0.016, 0.02, 20), white);
    endCap.position.set(s * (GRIP_X + 0.082), BAR_Y + 0.008, BAR_Z + 0.025); endCap.rotation.z = Math.PI / 2; steer.add(endCap);
    // mirror on a stalk from the clutch and brake perches
    const mPos = new Vector3(s * (GRIP_X + 0.03), BAR_Y + 0.235, BAR_Z - 0.2);
    steer.add(cylinderBetween(new Vector3(s * (GRIP_X - 0.15), BAR_Y + 0.025, BAR_Z - 0.03), mPos.clone().add(new Vector3(-s * 0.03, -0.02, 0.01)), 0.0045, satin));
    const mirror = new Group(); mirror.position.copy(mPos);
    mirror.rotation.set(0.12, s * 0.22, 0);
    const mBack = new Mesh(new RoundedBoxGeometry(0.12, 0.068, 0.024, 4, 0.016), black); mirror.add(mBack);
    const mGlass = new Mesh(new PlaneGeometry(0.104, 0.054), new MeshStandardMaterial({ color: 0x9aa7b4, metalness: 1, roughness: 0.06, envMapIntensity: 1.4 }));
    mGlass.position.z = 0.0125; mirror.add(mGlass);
    steer.add(mirror);
  }

  // front wheel: 21-inch spoked rim, knobbly tyre, disc, low mudguard
  const wheel = new Group(); wheel.position.copy(FRONT_AXLE); steer.add(wheel);
  const spin = new Group(); spin.rotation.order = "YXZ"; wheel.add(spin);
  const tyre = new Mesh(new TorusGeometry(0.315, 0.052, 18, 72), rubber); tyre.rotation.y = Math.PI / 2; tyre.scale.set(1, 1, 1.05); spin.add(tyre);
  const knobGeo = new BoxGeometry(0.024, 0.016, 0.026);
  const knobs = new InstancedMesh(knobGeo, rubber, 108);
  for (let i = 0, n = 0; i < 36; i++) {
    for (let r = -1; r <= 1; r++, n++) {
      const a = (i + (r ? 0.5 : 0)) / 36 * Math.PI * 2;
      const rad = 0.364 - Math.abs(r) * 0.012;
      dummy.position.set(r * 0.034, Math.cos(a) * rad, Math.sin(a) * rad);
      dummy.rotation.set(-a, 0, r * 0.35);
      dummy.scale.set(1, 1, 1); dummy.updateMatrix(); knobs.setMatrixAt(n, dummy.matrix);
    }
  }
  spin.add(knobs);
  const rim = new Mesh(new TorusGeometry(0.268, 0.011, 10, 72), satin); rim.rotation.y = Math.PI / 2; spin.add(rim);
  const hub = new Mesh(new CylinderGeometry(0.045, 0.045, 0.1, 24), alloy); hub.rotation.z = Math.PI / 2; spin.add(hub);
  const spokeGeos = [];
  for (let i = 0; i < 36; i++) {
    const a = i / 36 * Math.PI * 2, side = i % 2 ? 1 : -1;
    const from = new Vector3(side * 0.04, Math.cos(a + 0.18 * side) * 0.04, Math.sin(a + 0.18 * side) * 0.04);
    const to = new Vector3(0, Math.cos(a) * 0.262, Math.sin(a) * 0.262);
    spokeGeos.push(cylinderGeoBetween(from, to, 0.0018));
  }
  spin.add(new Mesh(mergeGeometries(spokeGeos), alloy));
  const disc = new Mesh(new RingGeometry(0.07, 0.15, 48, 1), new MeshStandardMaterial({ color: 0xa8adb2, metalness: 0.9, roughness: 0.35, side: DoubleSide }));
  disc.rotation.y = Math.PI / 2; disc.position.x = -0.07; spin.add(disc);
  const caliper = new Mesh(new RoundedBoxGeometry(0.03, 0.09, 0.05, 2, 0.01), anod);
  caliper.position.set(-0.085, 0.09, 0.08); wheel.add(caliper);
  const guardLow = new Mesh(shell((u, v, t) => {
    const a = MathUtils.lerp(-0.2, 1.7, u);
    const r = 0.39 + 0.012 * Math.sin(u * Math.PI);
    t.set((v * 2 - 1) * 0.07, Math.cos(a) * r, -Math.sin(a) * r);
  }, 28, 4), white);
  wheel.add(guardLow);

  /* ---------- the rider: gloves on the grips, jacket sleeves ---------- */
  const glove = new MeshPhysicalMaterial({ color: 0x1c1d20, roughness: 0.62, sheen: 0.5, sheenRoughness: 0.5, sheenColor: new Color(0x55585e), map: gloveTexture() });
  const jacket = new MeshStandardMaterial({ color: 0x7c8187, roughness: 0.85, map: fabricTexture() });
  const jacketAccent = new MeshStandardMaterial({ color: ORANGE, roughness: 0.7 });
  const [rightG, leftG] = await loadHands(base);
  const hands = {};
  for (const [g, s] of [[rightG, 1], [leftG, -1]]) {
    const h = rig(g.scene, glove, jacket, s, { nails: false, sleeve: false });
    h.root.scale.setScalar(1.08);   // gloved
    pose(h, GRIP);
    hands[s] = h;
    grips[s].group.add(h.root);
    placeOnGrip(h, s);
    // gauntlet cuff and sleeve, from the wrist back towards the shoulder
    h.root.updateMatrixWorld(true);
  }
  const arms = new Group(); bike.add(arms);
  const armParts = {};
  for (const s of [-1, 1]) {
    armParts[s] = {
      cuff: new Mesh(new CylinderGeometry(1, 1, 1, 24, 1, true), glove),
      fore: new Mesh(new CylinderGeometry(1, 1, 1, 24, 1, true), jacket),
      band: new Mesh(new CylinderGeometry(1, 1, 1, 24, 1, true), jacketAccent),
      upper: new Mesh(new CylinderGeometry(1, 1, 1, 24, 1, true), jacket),
      elbow: new Mesh(new SphereGeometry(0.064, 24, 16), jacket)
    };
    for (const k in armParts[s]) { armParts[s][k].castShadow = true; arms.add(armParts[s][k]); }
  }

  /* ---------- state ---------- */
  let width = 1, height = 1, disposed = false;
  let speed = 4, travel = 0, twist = 0, pitch = 0, pitchV = 0, t = 0, landed = 0, lastWheelie = false;
  let dashKey = "";
  const ctx = dashTex.image.getContext("2d");

  function resize() {
    const r = el.getBoundingClientRect();
    width = Math.max(1, Math.round(r.width)); height = Math.max(1, Math.round(r.height));
    renderer.setSize(width, height, false);
    const aspect = width / height;
    // an action camera's wide view, so both grips stay in shot on any screen
    const hfov = MathUtils.degToRad(aspect > 1.8 ? 104 : 98);
    camera.fov = MathUtils.radToDeg(2 * Math.atan(Math.tan(hfov / 2) / aspect));
    camera.aspect = aspect; camera.updateProjectionMatrix();
  }
  resize();

  const tmpQ = new Quaternion(), tmpE = new Euler(), wristW = new Vector3(), elbow = new Vector3(), shoulder = new Vector3();

  function render(st) {
    if (disposed) return;
    const dt = Math.min(0.05, st.dt || 0.016);
    t += dt;
    const rev = st.rev || 0;
    // road speed follows the revs; a wheelie carries it on
    const want = 3.5 + rev * 5.2 + (st.wheelie ? 6 : 0);
    speed += (want - speed) * (1 - Math.pow(0.25, dt));
    travel += speed * dt;

    // the world streams past
    trailTex.offset.y = (travel / 14) % 1;
    meadowTex.offset.y = (travel / (1800 / 70)) % 1;
    const wrap = (z) => { let v = (z + travel) % LOOP; if (v > 0) v -= LOOP; return v; };
    for (let i = 0; i < pineData.length; i++) {
      const p = pineData[i];
      dummy.position.set(p.x, 0, wrap(p.z) + 6); dummy.rotation.set(0, p.r, 0); dummy.scale.setScalar(p.s);
      dummy.updateMatrix(); pines.setMatrixAt(i, dummy.matrix);
    }
    pines.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < rockData.length; i++) {
      const p = rockData[i];
      dummy.position.set(p.x, p.s * 0.3, wrap(p.z) + 6); dummy.rotation.set(p.r, p.r * 2, 0); dummy.scale.set(p.s * 1.3, p.s * 0.75, p.s);
      dummy.updateMatrix(); rocks.setMatrixAt(i, dummy.matrix);
    }
    rocks.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < postData.length; i++) {
      const p = postData[i];
      dummy.position.set(p.x, 0, wrap(p.z) + 6); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1);
      dummy.updateMatrix(); posts.setMatrixAt(i, dummy.matrix); reflectors.setMatrixAt(i, dummy.matrix);
    }
    posts.instanceMatrix.needsUpdate = true; reflectors.instanceMatrix.needsUpdate = true;

    // throttle: the right hand rolls the grip back while held
    const wantTwist = st.holding ? 0.55 : (st.wheelie && st.wt < 3 ? 0.4 : 0.06 + rev * 0.02);
    twist += (wantTwist - twist) * (1 - Math.pow(0.0005, dt));

    // pitch: a little squat under throttle; the wheelie lifts the front
    // on the rear axle and sets it down with a fork bounce
    let target = (st.holding ? 0.012 : 0) + rev * 0.002;
    if (st.wheelie) {
      const w = st.wt || 0;
      const A = 0.5;
      if (w < 0.25) target = 0.02;
      else if (w < 1.05) target = A * outBack(clamp((w - 0.25) / 0.8));
      else if (w < 3.0) target = A + Math.sin((w - 1.05) * 3.4) * 0.035 + Math.sin((w - 1.05) * 7.3) * 0.01;
      else if (w < 3.5) target = A * (1 - inCubic(clamp((w - 3.0) / 0.5)));
      else target = 0;
      if (w >= 3.5 && landed === 0) landed = t;
    } else landed = 0;
    if (st.wheelie !== lastWheelie) { lastWheelie = st.wheelie; if (!st.wheelie) { pitch = 0; pitchV = 0; } }
    // a stiff spring towards the target, so it lifts with weight and lands with a bounce
    const k = st.wheelie ? 120 : 60, damp = st.wheelie ? 14 : 11;
    pitchV += ((target - pitch) * k - pitchV * damp) * dt;
    pitch += pitchV * dt;
    let bounce = 0;
    if (landed) { const l = t - landed; bounce = Math.exp(-l * 5) * Math.sin(l * 19) * 0.03; }

    // engine vibration and the trail's bumps
    const vib = (0.0004 + rev * 0.00045) * Math.sin(t * 96) + (0.0002 + rev * 0.0002) * Math.sin(t * 151 + 1.3);
    const bump = (noise1(travel * 0.55) * 0.012 + noise1(travel * 2.1 + 7) * 0.004) * Math.min(1, speed / 12) * (pitch > 0.1 ? 0.2 : 1);
    const roll = Math.sin(t * 0.37) * 0.018 + noise1(travel * 0.13 + 3) * 0.02;

    bike.position.set(0, 0, 0);
    bike.quaternion.identity();
    // rotate about the rear axle
    bike.position.sub(PIVOT).applyAxisAngle(new Vector3(1, 0, 0), pitch).add(PIVOT);
    bike.rotation.set(pitch, 0, roll);
    bike.position.y += bump + vib;
    front.position.y = -bounce;              // fork compresses on landing
    front.position.z = -bounce * 0.6;
    front.rotation.y = Math.sin(t * 0.9) * 0.012 + noise1(travel * 0.4 + 11) * 0.015;   // small steering corrections
    spin.rotation.x -= (speed * dt) / 0.36;

    const right = hands[1];
    right.root.parent.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), grips[1].axis);
    right.root.parent.quaternion.multiply(tmpQ.setFromAxisAngle(new Vector3(0, 1, 0), -twist));

    // the rider's head stays more level than the bike
    bike.updateMatrixWorld(true);
    const eye = EYE.clone().sub(PIVOT).applyAxisAngle(new Vector3(1, 0, 0), pitch).add(PIVOT);
    eye.y += bump * 0.55 + vib * 0.4;
    camera.position.copy(eye);
    tmpE.set(-0.31 + pitch * 0.42 + bump * 0.6, Math.sin(t * 0.21) * 0.01, roll * 0.5, "YXZ");
    camera.quaternion.setFromEuler(tmpE);

    // arms: from each glove's wrist back to the shoulder
    for (const s of [-1, 1]) {
      const h = hands[s];
      h.joints.wrist.getWorldPosition(wristW);
      bike.worldToLocal(wristW);
      shoulder.set(s * 0.215, 1.3, 0.16);
      elbow.set(s * 0.33, 1.13, -0.14);
      const towards = elbow.clone().sub(wristW).normalize();
      placeCyl(armParts[s].cuff, wristW.clone().addScaledVector(towards, -0.01), wristW.clone().addScaledVector(towards, 0.085), 0.039, 0.047);
      placeCyl(armParts[s].fore, wristW.clone().addScaledVector(towards, 0.075), elbow, 0.05, 0.062);
      placeCyl(armParts[s].band, wristW.clone().addScaledVector(towards, 0.085), wristW.clone().addScaledVector(towards, 0.105), 0.0515, 0.0525);
      placeCyl(armParts[s].upper, elbow, shoulder, 0.064, 0.075);
      armParts[s].elbow.position.copy(elbow);
    }

    // the dash: revs and the rating
    const kmh = Math.round(speed * 3.6);
    const key = [st.level, st.big, st.word, Math.round(rev * 10), kmh].join("|");
    if (key !== dashKey) { dashKey = key; drawDash(ctx, dashTex.image, st, rev, kmh); dashTex.needsUpdate = true; }

    renderer.render(scene, camera);
  }

  // in the background, so the page scrolls on towards the ride meanwhile
  await renderer.compileAsync(scene, camera);

  return {
    render, resize,
    destroy() { disposed = true; teardown(renderer, scene, [pmrem]); }
  };
}

/* ---------- the grip pose ---------- */
const GRIP = {
  "index-finger": [1.05, 1.35, 0.7], "middle-finger": [1.12, 1.4, 0.72],
  "ring-finger": [1.2, 1.42, 0.7], "pinky-finger": [1.25, 1.4, 0.65], thumb: [0.55, 0.65]
};
// put the hand around its grip: the grip runs along the group's y axis, so
// the knuckles line up with it and the palm wraps from above and behind
function placeOnGrip(h, s) {
  const root = h.root;
  // hand frame: fingers forward (-z), palm down (-y). Turn it so the knuckle
  // line (x) follows the grip (y of the group), fingers curl round from the top.
  root.quaternion.setFromEuler(new Euler(0, 0, s > 0 ? Math.PI / 2 : -Math.PI / 2));
  root.quaternion.premultiply(new Quaternion().setFromEuler(new Euler(s > 0 ? -0.75 : -0.75, 0, 0)));
  root.position.set(0, 0, 0);
  root.updateMatrixWorld(true);
  // centre of the grasp: the proximal finger joints, pulled in by the grip's radius
  const parent = root.parent;
  const c = new Vector3(), v = new Vector3(); let n = 0;
  for (const f of FINGERS) {
    const j = h.joints[f + "-phalanx-intermediate"];
    if (j) { j.getWorldPosition(v); parent.worldToLocal(v); c.add(v); n++; }
  }
  const tw = new Vector3(); h.joints["thumb-phalanx-distal"].getWorldPosition(tw); parent.worldToLocal(tw);
  c.divideScalar(n).lerp(tw, 0.35);
  // move that centre onto the grip's axis
  root.position.set(-c.x, -c.y + (s > 0 ? 0.0 : 0.0), -c.z);
  root.position.y += 0.005;
}

/* ---------- the far valley ---------- */
const BACKDROP_R = 2600;
// the photo strip (three mirrored copies of the valley) on the inside of a
// ring: 210 degrees round, centred dead ahead, its foot just under the
// horizon so the modelled ground's haze runs into the photo's own
function backdropRing(tex, renderer) {
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.minFilter = LinearMipmapLinearFilter;
  const arc = MathUtils.degToRad(210);
  const img = tex.image, aspect = img.width / img.height;
  // the strip's height from its width along the arc, squashed a little so
  // the peaks sit in the band the rider's eye takes in
  const h = (BACKDROP_R * arc) / aspect * 0.5;
  const geo = new CylinderGeometry(BACKDROP_R, BACKDROP_R, h, 160, 1, true, Math.PI - arc / 2, arc);
  // seen from inside: flip it so the photo reads the right way round
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
  const mat = new MeshBasicMaterial({ map: tex, side: BackSide, transparent: true, fog: false, toneMapped: false, depthWrite: false });
  const m = new Mesh(geo, mat);
  m.position.y = h / 2 - BACKDROP_R * Math.tan(MathUtils.degToRad(2.6));
  m.renderOrder = -1;
  return m;
}

/* ---------- geometry helpers ---------- */
function shell(fn, a, b) {
  const g = new ParametricGeometry((u, v, target) => fn(u, v, target), a, b);
  g.computeVertexNormals();
  return g;
}
function cylinderGeoBetween(a, b, r) {
  const d = b.clone().sub(a); const len = d.length();
  const g = new CylinderGeometry(r, r, len, 5, 1, true);
  g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()));
  const m = a.clone().add(b).multiplyScalar(0.5);
  g.translate(m.x, m.y, m.z);
  return g;
}
function cylinderBetween(a, b, r, mat) {
  const m = new Mesh(new CylinderGeometry(1, 1, 1, 20, 1, false), mat);
  placeCyl(m, a, b, r, r); m.castShadow = true;
  return m;
}
const UP = new Vector3(0, 1, 0);
function placeCyl(m, a, b, r0, r1) {
  const d = b.clone().sub(a); const len = d.length();
  if (m.geometry.parameters && (m.geometry.parameters.radiusTop !== r1 || m.geometry.parameters.radiusBottom !== r0)) {
    m.geometry.dispose();
    m.geometry = new CylinderGeometry(r1, r0, 1, 24, 1, true);
  }
  m.scale.set(1, len, 1);
  m.quaternion.setFromUnitVectors(UP, d.normalize());
  m.position.copy(a).add(b).multiplyScalar(0.5);
}
function pineGeometry() {
  const parts = [];
  const trunk = new CylinderGeometry(0.1, 0.22, 3, 6); trunk.translate(0, 1.5, 0); paintGeo(trunk, 0x4a3526);
  const tr = trunk.toNonIndexed(); tr.deleteAttribute("normal"); tr.deleteAttribute("uv"); parts.push(tr);
  const rnd = seeded(5);
  const tiers = 14;
  for (let k = 0; k < tiers; k++) {
    const f = k / (tiers - 1);
    const r = MathUtils.lerp(2.4, 0.35, Math.pow(f, 0.85)) * (0.85 + rnd() * 0.3), h = MathUtils.lerp(2.2, 1.2, f), y = 1.2 + f * 10.2;
    parts.push(branchTier(r, h, y, 26, rnd));
  }
  const g = mergeGeometries(parts);
  g.computeVertexNormals();
  return g;
}
// one whorl of branches: a cone whose rim is a ragged star, tips drooping
function branchTier(r, h, y, n, rnd) {
  const pos = [], col = [];
  const tip = new Color(0x56685a), inner = new Color(0x1c2620);
  const rim = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rnd() * 0.15, long = i % 2 === 0;
    const rr = r * (long ? 0.95 + rnd() * 0.2 : 0.5 + rnd() * 0.12);
    rim.push([Math.cos(a) * rr, y - (long ? 0.35 + rnd() * 0.25 : 0.1) * h * 0.5, Math.sin(a) * rr, long]);
  }
  for (let i = 0; i < n; i++) {
    const a = rim[i], b = rim[(i + 1) % n];
    pos.push(0, y + h, 0, b[0], b[1], b[2], a[0], a[1], a[2]);
    col.push(inner.r, inner.g, inner.b);
    const ca = a[3] ? tip : inner, cb = b[3] ? tip : inner;
    col.push(cb.r, cb.g, cb.b, ca.r, ca.g, ca.b);
    // underside, so the whorl has some depth from below
    pos.push(0, y + h * 0.15, 0, a[0], a[1], a[2], b[0], b[1], b[2]);
    col.push(0.12, 0.14, 0.11, 0.2, 0.24, 0.18, 0.2, 0.24, 0.18);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  return g;
}
function paintGeo(g, hex) {
  const c = new Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute("color", new Float32BufferAttribute(a, 3));
}
// the near ridges, forested and hazy; the snow peaks beyond are the photograph's
function mountains() {
  const g = new Group();
  const ranges = [
    { z: -900, w: 3600, h: 110, base: 0x26332d, seed: 9, snow: 999, rows: 50 }
  ];
  for (const R of ranges) {
    const geo = new PlaneGeometry(R.w, 900, 240, R.rows);
    geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position; const col = new Float32Array(p.count * 3);
    const base = new Color(R.base), snow = new Color(0xf3f1ee), rock = new Color(0x6d6a66), c = new Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const back = clamp((450 - z) / 900);               // 0 at the front edge, 1 at the back
      let h = (ridge(x * 0.0026, R.seed) * 0.7 + ridge(x * 0.007 + 4, R.seed + 1) * 0.3) * R.h * Math.pow(back, 0.7);
      h += noise1(x * 0.02 + z * 0.01 + R.seed) * 18 * back;
      // keep a valley open straight ahead
      h *= 0.35 + 0.65 * clamp(Math.abs(x) / 900);
      p.setY(i, h);
      c.copy(base);
      if (h > R.snow) c.lerp(snow, clamp((h - R.snow) / 60));
      else if (h > R.snow * 0.7) c.lerp(rock, (h - R.snow * 0.7) / (R.snow * 0.3));
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.setAttribute("color", new Float32BufferAttribute(col, 3));
    geo.computeVertexNormals();
    const m = new Mesh(geo, new MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }));
    m.position.z = R.z; g.add(m);
  }
  return g;
}

/* ---------- textures ---------- */
function canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
function seeded(s) { let x = s * 9973 % 2147483647 || 1; return () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; }
function hash(n) { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }
function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return (hash(i) * (1 - u) + hash(i + 1) * u) * 2 - 1; }
function ridge(x, seed) {
  let v = 0, a = 0.55, f = 1;
  for (let o = 0; o < 5; o++) { v += a * (1 - Math.abs(noise1(x * f + seed * 13.1 + o * 7.7))); f *= 2.1; a *= 0.5; }
  return Math.pow(v, 2.2);
}
function vnoise(w, h, scale, rnd) {
  const gw = Math.ceil(w / scale) + 2, gh = Math.ceil(h / scale) + 2, grid = new Float32Array(gw * gh);
  for (let i = 0; i < grid.length; i++) grid[i] = rnd();
  return (x, y) => {
    const gx = x / scale, gy = y / scale, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = grid[(iy % gh) * gw + (ix % gw)], b = grid[(iy % gh) * gw + ((ix + 1) % gw)];
    const c = grid[((iy + 1) % gh) * gw + (ix % gw)], d = grid[((iy + 1) % gh) * gw + ((ix + 1) % gw)];
    return (a * (1 - ux) + b * ux) * (1 - uy) + (c * (1 - ux) + d * ux) * uy;
  };
}
// 14 m wide by 14 m long: packed gravel, two worn wheel lines, grass verges
function trailTexture() {
  const W = 512, H = 512, c = canvas(W, H), ctx = c.getContext("2d");
  const img = ctx.createImageData(W, H), d = img.data, rnd = seeded(21);
  const n1 = vnoise(W, H, 48, rnd), n2 = vnoise(W, H, 9, rnd), n3 = vnoise(W, H, 3, rnd);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const m = (x / W) * 14 - 7;                    // metres from the centre
      const edge = 2.6 + (n1(x, y) - 0.5) * 1.2;     // the trail's edge wanders
      const onTrail = clamp((edge - Math.abs(m)) / 0.6);
      const rut = Math.exp(-Math.pow((Math.abs(m) - 0.55) / 0.22, 2));
      const g = n2(x, y) * 0.6 + n3(x, y) * 0.4, speck = rnd();
      // packed dust and gravel, as on a Himachal mountain road; ruts darker and smoother
      let r = 150 + g * 44 - rut * 30, gg = 128 + g * 38 - rut * 26, b = 98 + g * 30 - rut * 20;
      if (speck > 0.985) { r += 50; gg += 46; b += 40; } else if (speck < 0.02) { r -= 40; gg -= 36; b -= 30; }
      // verge: dry grass and scrub
      const gr = 96 + g * 50, gG = 92 + g * 44, gB = 56 + g * 26;
      const mix = onTrail;
      d[(y * W + x) * 4] = r * mix + gr * (1 - mix);
      d[(y * W + x) * 4 + 1] = gg * mix + gG * (1 - mix);
      d[(y * W + x) * 4 + 2] = b * mix + gB * (1 - mix);
      d[(y * W + x) * 4 + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8;
  return t;
}
function meadowTexture() {
  const W = 256, c = canvas(W, W), ctx = c.getContext("2d"), img = ctx.createImageData(W, W), d = img.data, rnd = seeded(4);
  const n1 = vnoise(W, W, 32, rnd), n2 = vnoise(W, W, 6, rnd);
  for (let i = 0; i < W * W; i++) {
    const x = i % W, y = (i / W) | 0, g = n1(x, y) * 0.6 + n2(x, y) * 0.4;
    d[i * 4] = 70 + g * 62; d[i * 4 + 1] = 70 + g * 52; d[i * 4 + 2] = 42 + g * 30; d[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8;
  return t;
}
function gripTexture() {
  const c = canvas(64, 128), ctx = c.getContext("2d");
  ctx.fillStyle = "#3a3a3a"; ctx.fillRect(0, 0, 64, 128);
  ctx.fillStyle = "#1a1a1a";
  for (let y = 0; y < 128; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < 64; x += 8) ctx.fillRect(x, y, 4, 4);
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(3, 4); t.colorSpace = SRGBColorSpace;
  return t;
}
function gloveTexture() {
  const c = canvas(128, 128), ctx = c.getContext("2d");
  ctx.fillStyle = "#2a2b2e"; ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  for (let y = 0; y < 128; y += 3) ctx.fillRect(0, y, 128, 1);
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(4, 4); t.colorSpace = SRGBColorSpace;
  return t;
}
function fabricTexture() {
  const c = canvas(128, 128), ctx = c.getContext("2d");
  ctx.fillStyle = "#9aa0a6"; ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = "rgba(0,0,0,0.08)";
  for (let y = 0; y < 128; y += 2) ctx.fillRect(0, y, 128, 1);
  for (let x = 0; x < 128; x += 2) ctx.fillRect(x, 0, 1, 128);
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(6, 6); t.colorSpace = SRGBColorSpace;
  return t;
}

/* ---------- the dash ---------- */
const DASH_FONT = '"Inter", "Helvetica Neue", Arial, system-ui, sans-serif';
function drawDash(ctx, c, st, rev, kmh) {
  const W = c.width, H = c.height;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0d1114"); g.addColorStop(1, "#05070a");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // rev bar across the top: six blocks, the last one red. It is the rating scale.
  const x0 = 34, bw = 88, gap = 9, y0 = 30, bh = 40;
  ctx.font = "600 22px " + DASH_FONT; ctx.textAlign = "center"; ctx.textBaseline = "top";
  for (let i = 0; i < 6; i++) {
    const on = rev > i + 0.15, red = i === 5;
    ctx.fillStyle = on ? (red ? "#ff2b3a" : (i >= 4 ? "#ffb02e" : "#ff7a1a")) : "rgba(255,255,255,0.09)";
    roundRect(ctx, x0 + i * (bw + gap), y0, bw, bh, 7); ctx.fill();
    ctx.fillStyle = "rgba(235,240,243,0.6)";
    ctx.fillText(i < 5 ? String(i + 1) : "MAX", x0 + i * (bw + gap) + bw / 2, y0 + bh + 8);
  }
  // rating, big; word under it; speed and gear on the sides
  ctx.fillStyle = "#f3f5f6"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  ctx.font = "800 120px " + DASH_FONT; ctx.fillText(st.big || "–", W / 2, 248);
  ctx.fillStyle = st.level > 5 ? "#ff6a4a" : "#ff8a2a"; ctx.font = "700 30px " + DASH_FONT;
  ctx.fillText(String(st.word || "IDLE").toUpperCase(), W / 2, 296);
  ctx.textAlign = "left"; ctx.fillStyle = "#f3f5f6"; ctx.font = "700 64px " + DASH_FONT; ctx.fillText(String(kmh), 36, 240);
  ctx.fillStyle = "rgba(235,240,243,0.55)"; ctx.font = "600 22px " + DASH_FONT; ctx.fillText("km/h", 38, 272);
  ctx.textAlign = "right"; ctx.fillStyle = "#f3f5f6"; ctx.font = "700 64px " + DASH_FONT; ctx.fillText(st.level ? String(Math.min(6, st.level)) : "N", W - 36, 240);
  ctx.fillStyle = "rgba(235,240,243,0.55)"; ctx.font = "600 22px " + DASH_FONT; ctx.fillText("gear", W - 38, 272);
  ctx.textAlign = "center"; ctx.fillStyle = "rgba(235,240,243,0.45)"; ctx.font = "600 20px " + DASH_FONT;
  ctx.fillText("YOUR RATING", W / 2, H - 18);
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function outBack(x) { const c = 1.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
function inCubic(x) { return x * x * x; }
