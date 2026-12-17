/*
 * The owner's hands, shared by the v2 scenes (keyboard and bike).
 * Model: the WebXR generic hand (MIT, Amazon 2019), skinned, in metres.
 */
import { Group, Mesh, MeshPhysicalMaterial, CylinderGeometry, SphereGeometry, Vector3, Quaternion, Matrix4 } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export function loadHands(base) {
  const loader = new GLTFLoader();
  return Promise.all([loader.loadAsync(base + "v2/hand-right.glb"), loader.loadAsync(base + "v2/hand-left.glb")]);
}
/* one hand only, for a scene that never shows the other */
export function loadHand(base, side) {
  return new GLTFLoader().loadAsync(base + "v2/hand-" + side + ".glb");
}

/* ---------- hands ---------- */
/* The WebXR hand's joints are all children of one root (each joint is
   tracked in its own right in XR), so bending a knuckle does not carry the
   rest of the finger. pose() walks each finger as a chain instead: every
   bend turns the joints after it about its own pivot. */
export const FINGERS = ["index-finger", "middle-finger", "ring-finger", "pinky-finger"];
export function rig(gltfScene, skin, sleeveMat, side, opts = {}) {
  const root = new Group();
  const hand = gltfScene;
  const joints = {};
  hand.traverse((o) => {
    if (o.isSkinnedMesh || o.isMesh) {
      o.material = skin; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
    }
    if (o.isBone || (o.name && o.name !== "Armature" && !o.isMesh)) joints[o.name] = o;
  });
  // model: fingers along -y, thumb towards -z, palm towards -x (right) or
  // +x (left, mirrored). World: fingers away from the camera (-z), palm down.
  const m = new Matrix4();
  if (side > 0) m.makeBasis(new Vector3(0, 1, 0), new Vector3(0, 0, 1), new Vector3(1, 0, 0));
  else m.makeBasis(new Vector3(0, -1, 0), new Vector3(0, 0, 1), new Vector3(-1, 0, 0));
  hand.quaternion.setFromRotationMatrix(m);
  root.add(hand);
  const restP = {}, restQ = {};
  for (const n in joints) { restP[n] = joints[n].position.clone(); restQ[n] = joints[n].quaternion.clone(); }
  const palm = new Vector3(side > 0 ? -1 : 1, 0, 0);
  // fingernails, carried by each distal joint
  const nailMat = new MeshPhysicalMaterial({ color: 0xc99a88, roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.25 });
  const nailGeo = new SphereGeometry(1, 18, 10);
  const R = { "index-finger": 0.0068, "middle-finger": 0.0071, "ring-finger": 0.0066, "pinky-finger": 0.0057 };
  if (opts.nails !== false) for (const f of FINGERS) {
    const dj = f + "-phalanx-distal", tj = f + "-tip";
    if (!joints[dj] || !restP[tj]) continue;
    const d = restP[tj].clone().sub(restP[dj]); const len = d.length(); d.normalize();
    const back = palm.clone().negate(); const dors = back.sub(d.clone().multiplyScalar(back.dot(d))).normalize();
    const x = new Vector3().crossVectors(dors, d).normalize();
    const qm = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, dors, d));
    const center = restP[dj].clone().addScaledVector(d, len * 0.62).addScaledVector(dors, R[f] * 0.95);
    const inv = restQ[dj].clone().invert();
    const nail = new Mesh(nailGeo, nailMat);
    nail.scale.set(R[f] * 0.78, 0.0011, len * 0.5);
    nail.position.copy(center.sub(restP[dj]).applyQuaternion(inv));
    nail.quaternion.copy(inv).multiply(qm);
    joints[dj].add(nail);
  }
  // a sleeve from the wrist back and up towards the camera
  if (opts.sleeve === false) return { root, hand, joints, restP, restQ, palm, side };
  const wrist = restP.wrist ? restP.wrist.clone().applyQuaternion(hand.quaternion) : new Vector3();
  const dir = new Vector3(side * -0.08, 0.32, 1).normalize();
  const len = 0.36;
  const sleeve = new Mesh(new CylinderGeometry(0.034, 0.046, len, 32, 1, true), sleeveMat);
  sleeve.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), dir);
  sleeve.position.copy(wrist).addScaledVector(dir, len / 2 - 0.012);
  sleeve.castShadow = true; root.add(sleeve);
  const cuff = new Mesh(new CylinderGeometry(0.0285, 0.0335, 0.026, 32, 1, false), sleeveMat);
  cuff.quaternion.copy(sleeve.quaternion);
  cuff.position.copy(wrist).addScaledVector(dir, 0.004); root.add(cuff);
  return { root, hand, joints, restP, restQ, palm, side };
}

const _q = new Quaternion(), _qc = new Quaternion(), _v = new Vector3(), _a = new Vector3();
export function chain(r, names, angles) {
  const J = r.joints, P = r.restP, Q = r.restQ;
  if (!J[names[0]]) return;
  // flex axis: across the finger, so the tip turns towards the palm
  const d = _v.copy(P[names[names.length - 1]]).sub(P[names[1]]).normalize();
  const axis = _a.copy(d).cross(r.palm).normalize();
  _qc.identity();
  let prevNew = P[names[1]].clone();
  for (let i = 1; i < names.length; i++) {
    const n = names[i]; if (!J[n]) continue;
    if (i > 1) {
      const off = P[n].clone().sub(P[names[i - 1]]).applyQuaternion(_qc);
      prevNew = prevNew.clone().add(off);
    }
    J[n].position.copy(prevNew);
    const a = angles[i - 1] || 0;
    if (a) _qc.premultiply(_q.setFromAxisAngle(axis, a));
    J[n].quaternion.copy(_qc).multiply(Q[n]);
  }
}
export function pose(r, p) {
  for (const f of FINGERS) {
    const a = p[f] || p.rest || [0.3, 0.4, 0.25];
    chain(r, [f + "-metacarpal", f + "-phalanx-proximal", f + "-phalanx-intermediate", f + "-phalanx-distal", f + "-tip"], a);
  }
  chain(r, ["thumb-metacarpal", "thumb-phalanx-proximal", "thumb-phalanx-distal", "thumb-tip"], p.thumb || [0.15, 0.2]);
}
export const RELAXED = { rest: [0.42, 0.5, 0.3], "pinky-finger": [0.5, 0.6, 0.35], thumb: [0.1, 0.15] };
export const ON_MOUSE = { rest: [0.28, 0.42, 0.28], "pinky-finger": [0.42, 0.5, 0.3], thumb: [0.05, 0.1] };
export function pointing(dip) {
  return {
    "index-finger": [0.2 + 0.1 * dip, 0.32 + 0.12 * dip, 0.22],
    "middle-finger": [1.0, 1.25, 0.8], "ring-finger": [1.05, 1.3, 0.8], "pinky-finger": [1.05, 1.25, 0.75],
    thumb: [0.35, 0.5]
  };
}
export function blendPose(a, b, t) {
  const out = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[k] || a.rest, y = b[k] || b.rest;
    if (!x || !y) continue;
    out[k] = x.map((v, i) => v + ((y[i] || 0) - v) * t);
  }
  return out;
}
export function tipOffset(r, out) {
  r.root.updateMatrixWorld(true);
  const tip = r.joints["index-finger-tip"];
  tip.getWorldPosition(out);
  return out.sub(r.root.position);
}

// the middle of the palm, relative to the hand's root
export function palmOffset(r) {
  r.root.updateMatrixWorld(true);
  const c = new Vector3(), v = new Vector3(); let n = 0;
  for (const f of FINGERS) { const j = r.joints[f + "-metacarpal"]; if (j) { j.getWorldPosition(v); c.add(v); n++; } }
  if (r.joints.wrist) { r.joints.wrist.getWorldPosition(v); c.add(v); n++; }
  return c.divideScalar(n).sub(r.root.position);
}
