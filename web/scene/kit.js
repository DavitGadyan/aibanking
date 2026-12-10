// Materials, furniture and low-poly people for the bank. Everything is added
// to a geom.js Builder, which merges parts per material into a few meshes.
import * as THREE from 'three';
import { sphere, torus } from '../lib/geom.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.84, metalness: 0, ...o });
const glow = (color, k = 1.4) => new THREE.MeshStandardMaterial({ color: '#111', emissive: color, emissiveIntensity: k, roughness: 0.6 });

export function createMats() {
  return {
    contact: new THREE.MeshBasicMaterial({ color: 0, transparent: true, vertexColors: true, depthWrite: false }),
    plot: std('#2f2c29'),
    asphalt: std('#2a2928', { roughness: 0.95 }),
    pave: std('#8f887c'),
    curb: std('#c9c2b5'),
    lane: std('#e6dfd0'),
    grass: std('#6c9a45'),
    plinth: std('#cfc6b6'),
    floor: std('#cdbfa8', { roughness: 0.7 }),
    wall: std('#f1eadf'),
    trim: std('#d6cdbd'),
    partition: std('#e9e2d5'),
    glass: new THREE.MeshStandardMaterial({ color: '#cfeaf2', transparent: true, opacity: 0.2, roughness: 0.08, depthWrite: false }),
    wood: std('#c79b6b', { roughness: 0.6 }),
    woodDark: std('#8a6444', { roughness: 0.6 }),
    white: std('#f5f0e7'),
    dark: std('#34302c', { roughness: 0.55 }),
    metal: std('#a4a8ac', { roughness: 0.45, metalness: 0.2 }),
    amber: std('#f2b766'),
    sofa: std('#dd7a3e', { roughness: 0.95 }),
    sofaBlue: std('#3f6f8f', { roughness: 0.95 }),
    chair: std('#4a4f57'),
    pot: std('#b6735b'),
    leaf: std('#5c9a3f'),
    leaf2: std('#7bb24c'),
    trunk: std('#7c5b3d'),
    paper: std('#fbf8f1'),
    screen: glow('#7cc4ff', 1.5),
    led: glow('#58e08a', 2.2),
    ledAmber: glow('#f2b766', 2.2),
    ring: glow('#6fd0ff', 1.6),
    gateGlow: new THREE.MeshStandardMaterial({ color: '#111', emissive: '#f2b766', emissiveIntensity: 1.1, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }),
    skin: ['#f0c8a4', '#c98f68', '#8d5a3c'].map((c) => std(c, { roughness: 0.7 })),
    hair: ['#2b2420', '#6b4a2e', '#c9a35e', '#8d8a86'].map((c) => std(c)),
    shirt: ['#3d8f86', '#d96a4a', '#5a78c8', '#e2b23f', '#7f5fb0', '#f2ede4', '#2f3b52'].map((c) => std(c)),
    pants: ['#2f3540', '#5b5148', '#1f4d6b'].map((c) => std(c)),
  };
}

// Realistic GLB props, when loaded (see assets.js). place() records where one
// goes; bank.js adds the clones after the zone's merged meshes are built.
const MODELS = new Map();
export function setModels(models = {}) { MODELS.clear(); for (const [k, v] of Object.entries(models)) if (v) MODELS.set(k, v); }
export const hasModel = (name) => MODELS.has(name);
function place(b, name, x, z, rot = 0, { scale = 1, sx = 1, tint = null } = {}) {
  const model = MODELS.get(name);
  if (!model) return false;
  const local = new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot), new THREE.Vector3(scale * sx, scale, scale));
  (b.placements ||= []).push({ model, tint, matrix: b.m.clone().multiply(local) });
  return true;
}
const tinted = new Map(); // one cloned material per (material, tint), shared by every instance
export function addPlacements(b, group) {
  for (const p of b.placements || []) {
    const o = p.model.clone(true);
    if (p.tint) o.traverse((m) => {
      if (!m.isMesh) return;
      const key = m.material.uuid + p.tint;
      if (!tinted.has(key)) { const c = m.material.clone(); c.color.set(p.tint); tinted.set(key, c); }
      m.material = tinted.get(key);
    });
    o.matrix.copy(p.matrix); o.matrixAutoUpdate = false;
    group.add(o);
  }
  b.placements = [];
}
// light tints so repeated figures don't read as clones
const TINTS = [null, '#ffe9d6', '#dfe6ff', '#e9ffe4', '#f3dcc6', '#d9d2cc'];

const pick = (list, i) => list[((i % list.length) + list.length) % list.length];

// Local +z is the direction the person faces.
export function person(b, M, x, z, rot = 0, o = {}) {
  const { seated = false, shirt = 0, skin = 0, hair = 0, pants = 0, phone = null, scale = 1 } = o;
  if (!o.plain) {
    const name = seated ? 'seated' : (shirt + hair) % 2 ? 'woman' : 'man';
    const size = scale * (0.97 + 0.015 * ((shirt + skin * 2 + hair) % 5));
    if (place(b, name, x, z, rot, { scale: size, tint: pick(TINTS, shirt + skin * 3 + hair) })) return;
  }
  const S = pick(M.shirt, shirt), K = pick(M.skin, skin), H = pick(M.hair, hair), P = pick(M.pants, pants);
  b.push(x, 0, z, rot, scale);
  let top;
  if (!seated) {
    b.cyl(P, 0.07, 0.062, 0.82, -0.09, 0, 0, 10);
    b.cyl(P, 0.07, 0.062, 0.82, 0.09, 0, 0, 10);
    b.box(S, 0.4, 0.6, 0.22, 0, 0.8, 0, 0.09);
    b.cyl(S, 0.05, 0.045, 0.54, -0.25, 0.82, 0, 8);
    if (phone !== 'ear') b.cyl(S, 0.05, 0.045, 0.54, 0.25, 0.82, 0, 8);
    top = 1.4;
  } else {
    b.box(P, 0.15, 0.14, 0.46, -0.1, 0.44, 0.2, 0.05);
    b.box(P, 0.15, 0.14, 0.46, 0.1, 0.44, 0.2, 0.05);
    b.cyl(P, 0.065, 0.06, 0.46, -0.1, 0, 0.4, 10);
    b.cyl(P, 0.065, 0.06, 0.46, 0.1, 0, 0.4, 10);
    b.box(S, 0.4, 0.56, 0.22, 0, 0.5, 0, 0.09);
    b.box(S, 0.09, 0.09, 0.36, -0.24, 0.82, 0.15, 0.04);
    b.box(S, 0.09, 0.09, 0.36, 0.24, 0.82, 0.15, 0.04);
    top = 1.06;
  }
  b.cyl(K, 0.05, 0.05, 0.08, 0, top, 0, 8);
  b.add(sphere(0.125, 14, 10), K, 0, top + 0.175, 0);
  b.add(sphere(0.133, 14, 10), H, 0, top + 0.2, -0.02, 0, 0, 0, 1, 0.84, 1);
  if (phone === 'hand') b.box(M.screen, 0.09, 0.16, 0.012, 0.16, seated ? 0.84 : 1.0, 0.36, 0.004);
  if (phone === 'ear') {
    b.box(S, 0.09, 0.3, 0.09, 0.25, 1.06, 0.06, 0.04);
    b.box(M.dark, 0.03, 0.15, 0.08, 0.15, top + 0.1, 0.02, 0.01);
  }
  b.pop();
}

export function chair(b, M, x, z, rot = 0) {
  b.push(x, 0, z, rot);
  b.cyl(M.dark, 0.03, 0.03, 0.4, 0, 0, 0, 8);
  b.cyl(M.dark, 0.22, 0.22, 0.03, 0, 0, 0, 12);
  b.box(M.chair, 0.44, 0.07, 0.44, 0, 0.38, 0, 0.03);
  b.box(M.chair, 0.42, 0.46, 0.06, 0, 0.5, -0.21, 0.03);
  b.pop();
}

export function monitor(b, M, x, y, z, rot = 0, w = 0.56) {
  b.push(x, y, z, rot);
  b.cyl(M.dark, 0.1, 0.12, 0.015, 0, 0, 0, 12);
  b.cyl(M.dark, 0.018, 0.018, 0.14, 0, 0, 0, 8);
  b.box(M.dark, w, 0.34, 0.03, 0, 0.12, 0, 0.012);
  b.box(M.screen, w - 0.05, 0.29, 0.006, 0, 0.145, 0.016, 0.002);
  b.pop();
}

// The user sits on local +z, facing -z. Monitors face the user.
export function desk(b, M, x, z, rot = 0, w = 1.6, d = 0.75, mat = null) {
  if (place(b, 'desk', x, z, rot, { sx: w / 1.7 })) return;
  b.push(x, 0, z, rot);
  b.box(mat || M.wood, w, 0.05, d, 0, 0.71, 0, 0.02);
  b.box(M.white, 0.05, 0.71, d - 0.12, -(w / 2 - 0.07), 0, 0, 0.01);
  b.box(M.white, 0.05, 0.71, d - 0.12, w / 2 - 0.07, 0, 0, 0.01);
  b.box(M.white, w - 0.16, 0.38, 0.03, 0, 0.3, -(d / 2 - 0.06), 0.01);
  b.pop();
}

export function workstation(b, M, x, z, rot = 0, o = {}) {
  const { w = 1.6, monitors = 1, who = {}, empty = false } = o;
  desk(b, M, x, z, rot, w);
  b.push(x, 0, z, rot);
  const step = 0.62;
  for (let i = 0; i < monitors; i++) monitor(b, M, (i - (monitors - 1) / 2) * step, 0.76, -0.14, 0, 0.56);
  b.box(M.dark, 0.36, 0.015, 0.13, 0, 0.76, 0.16, 0.005);
  if (empty || !hasModel('seated')) chair(b, M, 0, 0.66, Math.PI); // the seated figure brings its own chair
  if (!empty) person(b, M, 0, 0.62, Math.PI, { seated: true, ...who });
  b.pop();
}

export function sofa(b, M, x, z, rot = 0, w = 1.8, mat = null) {
  if (!mat && w > 1.5 && place(b, 'sofa', x, z, rot)) return;
  const m = mat || M.sofa;
  b.push(x, 0, z, rot);
  b.box(m, w, 0.3, 0.8, 0, 0.12, 0, 0.08);
  b.box(m, w, 0.5, 0.2, 0, 0.3, -0.32, 0.08);
  b.box(m, 0.18, 0.34, 0.8, -(w / 2 - 0.09), 0.3, 0, 0.07);
  b.box(m, 0.18, 0.34, 0.8, w / 2 - 0.09, 0.3, 0, 0.07);
  b.cyl(M.dark, 0.03, 0.03, 0.12, -(w / 2 - 0.12), 0, 0.3, 6);
  b.cyl(M.dark, 0.03, 0.03, 0.12, w / 2 - 0.12, 0, 0.3, 6);
  b.pop();
}

export function plant(b, M, x, z, s = 1) {
  b.push(x, 0, z, 0, s);
  b.cyl(M.pot, 0.2, 0.15, 0.36, 0, 0, 0, 12);
  b.cyl(M.trunk, 0.025, 0.03, 0.5, 0, 0.36, 0, 6);
  b.add(sphere(0.3, 10, 8), M.leaf, 0, 1.0, 0);
  b.add(sphere(0.22, 10, 8), M.leaf2, 0.2, 0.82, 0.08);
  b.add(sphere(0.2, 10, 8), M.leaf2, -0.18, 0.86, -0.1);
  b.pop();
}

export function tree(b, M, x, z, s = 1) {
  b.push(x, 0, z, 0, s);
  b.box(M.curb, 1.9, 0.12, 1.9, 0, 0.06, 0, 0.03);
  b.box(M.grass, 1.6, 0.1, 1.6, 0, 0.1, 0, 0.03);
  if (place(b, 'tree', 0, 0, (x * 1.7 + z) % 6.28)) { b.pop(); return; }
  b.cyl(M.trunk, 0.13, 0.19, 2.1, 0, 0.1, 0, 10);
  b.add(sphere(1.0, 14, 10), M.leaf, 0, 3.0, 0);
  b.add(sphere(0.74, 12, 9), M.leaf2, 0.7, 2.6, 0.3);
  b.add(sphere(0.7, 12, 9), M.leaf2, -0.66, 2.7, -0.2);
  b.add(sphere(0.62, 12, 9), M.leaf, 0.1, 2.5, -0.68);
  b.add(sphere(0.6, 12, 9), M.leaf2, -0.1, 3.55, 0.3);
  b.pop();
}

// A database unit: three stacked drums with a light band each.
export function dbStack(b, M, x, z, s = 1) {
  b.push(x, 0, z, 0, s);
  for (let i = 0; i < 3; i++) {
    b.cyl(M.dark, 0.34, 0.34, 0.36, 0, 0.04 + i * 0.42, 0, 28);
    b.cyl(M.ring, 0.345, 0.345, 0.035, 0, 0.3 + i * 0.42, 0, 28);
    b.cyl(M.metal, 0.3, 0.3, 0.04, 0, 0.4 + i * 0.42, 0, 28);
  }
  b.pop();
}

// Server rack. Front (with the lights) faces local +z.
export function rack(b, M, x, z, rot = 0, seed = 0) {
  if (place(b, 'rack', x, z, rot)) return;
  b.push(x, 0, z, rot);
  b.box(M.dark, 0.66, 2.05, 0.9, 0, 0, 0, 0.02);
  for (let i = 0; i < 9; i++) {
    const y = 0.22 + i * 0.19;
    b.box(M.metal, 0.54, 0.012, 0.01, 0, y + 0.09, 0.452, 0.002);
    const m = (i * 5 + seed * 3) % 7 === 0 ? M.ledAmber : M.led;
    b.box(m, 0.05, 0.03, 0.012, -0.2 + ((i + seed) % 3) * 0.06, y, 0.452, 0.004);
    if ((i + seed) % 2) b.box(M.screen, 0.16, 0.03, 0.012, 0.12, y, 0.452, 0.004);
  }
  b.pop();
}

export function atm(b, M, x, z, rot = 0) {
  if (place(b, 'atm', x, z, rot)) return;
  b.push(x, 0, z, rot);
  b.box(M.white, 0.9, 1.9, 0.7, 0, 0, 0, 0.05);
  b.box(M.amber, 0.9, 0.22, 0.72, 0, 1.9, 0, 0.04);
  b.box(M.dark, 0.6, 0.46, 0.04, 0, 1.12, 0.34, 0.02);
  b.box(M.screen, 0.52, 0.38, 0.01, 0, 1.16, 0.362, 0.006);
  b.box(M.metal, 0.6, 0.06, 0.3, 0, 0.92, 0.42, 0.02);
  b.box(M.dark, 0.22, 0.03, 0.02, 0.14, 0.8, 0.352, 0.005);
  b.pop();
}

// Dome-style camera on a short arm. Lens points along local +z, tilted down.
export function cctv(b, M, x, y, z, rot = 0) {
  b.push(x, y, z, rot);
  b.box(M.white, 0.1, 0.1, 0.3, 0, 0, 0.1, 0.02);
  b.box(M.white, 0.16, 0.14, 0.34, 0, -0.16, 0.34, 0.04);
  b.cyl(M.dark, 0.05, 0.05, 0.03, 0, -0.14, 0.5, 10);
  b.box(M.led, 0.02, 0.02, 0.012, 0.05, -0.05, 0.512, 0.004);
  b.pop();
}

// Backing frame and foot for a canvas screen. Returns nothing: bank.js places
// the screen mesh itself at the same spot.
export function totem(b, M, x, z, rot, w, h, y) {
  b.push(x, 0, z, rot);
  b.box(M.dark, w + 0.12, h + 0.12, 0.07, 0, y - h / 2 - 0.06, -0.045, 0.03);
  b.box(M.dark, 0.1, y - h / 2, 0.07, 0, 0, -0.045, 0.02);
  b.box(M.dark, 0.6, 0.04, 0.4, 0, 0, -0.045, 0.015);
  b.pop();
}

export function wallFrame(b, M, x, y, z, rot, w, h) {
  b.push(x, 0, z, rot);
  b.box(M.dark, w + 0.12, h + 0.12, 0.06, 0, y - h / 2 - 0.06, -0.04, 0.03);
  b.pop();
}

export function floorRing(b, M, x, z, r) {
  b.add(torus(r, 0.03, 6, 48), M.ring, x, 0.04, z, Math.PI / 2, 0, 0);
}

// Straight wall or partition between two points on the floor plan.
export function wallSeg(b, mat, x0, z0, x1, z1, h, t = 0.1, y = 0) {
  const len = Math.hypot(x1 - x0, z1 - z0);
  if (len < 0.01) return;
  const horiz = Math.abs(x1 - x0) >= Math.abs(z1 - z0);
  b.slab(mat, horiz ? len : t, h, horiz ? t : len, (x0 + x1) / 2, y, (z0 + z1) / 2);
}
