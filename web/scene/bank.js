// The cutaway bank: plot, street, shell, and one furnished zone per product.
import * as THREE from 'three';
import { Builder } from '../lib/geom.js';
import { BUILDING, ENTRANCE, ZONES, zoneCenter } from './layout.js';
import { createMats, tiled, worldUV, setModels, addPlacements, hasModel, person, chair, monitor, desk, workstation, sofa, plant, tree, dbStack, rack, atm, cctv, totem, wallFrame, floorRing, wallSeg } from './kit.js';
import { createScreen, createSign } from './screens.js';

export const FLOOR = 0.22; // top of the building plinth
const PAVE = 0.1;
const Q = Math.PI / 4;
const PAD_TONES = ['#cfc6b8', '#bfcacc', '#cdbfb4', '#bcc6d2', '#cac7b4', '#c8bfcc'];
const TILED_ZONES = new Set(['mobile', 'kyc', 'copilot', 'fraud', 'gateway']); // stone tiles; the rest get wood

function buildShell(M, root) {
  const s = new Builder(M);
  const { x0, z0, x1, z1 } = BUILDING;

  // plot, pavement, roads
  s.box(M.plot, 38, 0.7, 31, 0.5, -0.7, 2.5, 0.15);
  s.box(M.pave, 28, PAVE, 22.4, 0.5, 0, 1.8, 0.04);
  s.box(M.grass, 4.6, 0.08, 26.2, -16.1, 0, 0.1, 0.02);
  s.box(M.grass, 28.3, 0.08, 3.5, 0.65, 0, -11.2, 0.02);
  s.slab(M.asphalt, 38, 0.03, 4.2, 0.5, 0, 15.6);
  s.slab(M.asphalt, 4.2, 0.03, 31, 17.1, 0, 2.5);
  for (let x = -17; x <= 13; x += 2.4) if (x < -2.6 || x > 1.6) s.slab(M.lane, 1.2, 0.036, 0.14, x, 0, 15.6);
  for (let z = -12; z <= 12; z += 2.4) s.slab(M.lane, 0.14, 0.036, 1.2, 17.1, 0, z);
  for (let i = 0; i < 5; i++) s.slab(M.lane, 0.42, 0.037, 3.3, -2.1 + i * 0.8, 0, 15.6);

  // plinth and floor
  s.box(M.floor, 20.5, FLOOR, 14.5, 0, 0, 0, 0.03);

  // tall back walls (north, west) with a cap
  s.slab(M.wall, 20.5, 3.4, 0.25, 0, 0, z0 - 0.125);
  s.slab(M.wall, 0.25, 3.4, 14.5, x0 - 0.125, 0, 0);
  s.slab(M.trim, 20.62, 0.08, 0.34, 0, 3.4, z0 - 0.125);
  s.slab(M.trim, 0.34, 0.08, 14.62, x0 - 0.125, 3.4, 0);

  // low front walls (south with the entrance gap, east) and glazing above
  const low = 0.62, gz = z1 + 0.125, gx = x1 + 0.125;
  wallSeg(s, M.wall, x0 - 0.25, gz, ENTRANCE.x0, gz, low, 0.25);
  wallSeg(s, M.wall, ENTRANCE.x1, gz, x1 + 0.25, gz, low, 0.25);
  wallSeg(s, M.wall, gx, z0 - 0.25, gx, z1 + 0.25, low, 0.25);
  wallSeg(s, M.glass, x0, gz, ENTRANCE.x0, gz, 0.95, 0.04, low);
  wallSeg(s, M.glass, ENTRANCE.x1, gz, x1, gz, 0.95, 0.04, low);
  wallSeg(s, M.glass, gx, z0, gx, z1, 0.95, 0.04, low);

  // entrance portal
  s.box(M.dark, 0.18, 2.7, 0.32, ENTRANCE.x0, 0, gz, 0.02);
  s.box(M.dark, 0.18, 2.7, 0.32, ENTRANCE.x1, 0, gz, 0.02);
  s.box(M.dark, 2.56, 0.56, 0.36, -0.6, 2.7, gz, 0.03);
  s.slab(M.dark, 2.0, 0.02, 1.1, -0.6, PAVE, 8.0);

  // interior partitions
  s.push(0, FLOOR, 0);
  const P = M.partition, G = M.glass, lo = 0.9, hi = 2.3;
  const glassWall = (ax, az, bx, bz) => { wallSeg(s, M.dark, ax, az, bx, bz, 0.1, 0.1); wallSeg(s, G, ax, az, bx, bz, hi, 0.05, 0.1); wallSeg(s, M.dark, ax, az, bx, bz, 0.06, 0.08, hi + 0.1); };
  glassWall(-10, -1, -8.2, -1); glassWall(-7, -1, -5.5, -1);
  glassWall(-5.5, -1, -4.7, -1); glassWall(-3.3, -1, -2.5, -1);
  glassWall(-5.5, -7, -5.5, -1); glassWall(-2.5, -7, -2.5, -1);
  wallSeg(s, P, -2.5, -1, -0.4, -1, lo); wallSeg(s, P, 0.9, -1, 3, -1, lo);
  wallSeg(s, P, 3, -1, 5.8, -1, lo); wallSeg(s, P, 7.2, -1, 10, -1, lo);
  wallSeg(s, P, 3, -7, 3, -1, lo);
  wallSeg(s, P, -6.5, -1, -6.5, 2.4, lo); wallSeg(s, P, -6.5, 3.6, -6.5, 7, lo);
  wallSeg(s, P, -6.5, 3, -5, 3, lo); wallSeg(s, P, -4, 3, -2.5, 3, lo);
  wallSeg(s, P, -2.5, -1, -2.5, 0.5, lo); wallSeg(s, P, -2.5, 1.7, -2.5, 4.4, lo); wallSeg(s, P, -2.5, 5.6, -2.5, 7, lo);
  wallSeg(s, P, 4.5, -1, 4.5, 0.6, lo); wallSeg(s, P, 4.5, 2, 4.5, 4.6, lo); wallSeg(s, P, 4.5, 5.8, 4.5, 7, lo);
  wallSeg(s, P, 4.5, 3, 6.6, 3, lo); wallSeg(s, P, 7.8, 3, 10, 3, lo);

  // lobby: people passing through, a queue, plants
  person(s, M, 2.5, 1.3, Math.PI / 2, { shirt: 3, skin: 0, hair: 1, pants: 1 });
  person(s, M, 3.3, 0.1, Math.PI / 2, { shirt: 4, skin: 2, hair: 0, pants: 2 });
  plant(s, M, 1.75, -0.5); plant(s, M, 3.95, 3.1, 0.9); plant(s, M, -2.0, 6.4, 0.9);
  s.pop();

  // street: trees and passers-by
  s.push(0, PAVE, 0);
  tree(s, M, -11.6, 11.6, 0.8); tree(s, M, -5.8, 11.6, 0.72); tree(s, M, 12.6, 11.4, 0.8);
  tree(s, M, 13.0, 0.6, 0.74); tree(s, M, 13.0, -6.2, 0.8); tree(s, M, -12.2, -4.0, 0.85);
  person(s, M, -8.6, 12.3, Math.PI / 2, { shirt: 1, skin: 0, hair: 2, pants: 0 });
  s.with(-7.7, 0, 12.5, Math.PI / 2, () => { // a dog on a lead
    s.box(M.woodDark, 0.2, 0.2, 0.5, 0, 0.22, 0, 0.08); s.box(M.woodDark, 0.17, 0.17, 0.2, 0, 0.36, 0.3, 0.06);
    for (const [dx, dz] of [[-0.07, -0.18], [0.07, -0.18], [-0.07, 0.18], [0.07, 0.18]]) s.cyl(M.woodDark, 0.03, 0.03, 0.24, dx, 0, dz, 6);
  });
  person(s, M, -3.2, 11.7, -Math.PI / 2, { shirt: 2, skin: 2, hair: 0, pants: 1 });
  person(s, M, -0.4, 9.3, Math.PI, { shirt: 6, skin: 0, hair: 3, pants: 0 });
  person(s, M, 11.9, 4.4, 0, { shirt: 0, skin: 1, hair: 1, pants: 2 });
  s.pop();

  const shell = s.build();
  shell.traverse((o) => { if (o.isMesh) worldUV(o); });
  root.add(shell);
  addPlacements(s, root);

  const sign = createSign('AI BANK', 2.3, 0.42);
  sign.position.set(-0.6, 2.98, gz + 0.19);
  root.add(sign);
}

// Each builder gets a Builder already pushed to the zone's floor height and a
// `screen(id, w, h, x, y, z, rot, kind)` helper for the zone's canvas screen.
const FURNISH = {
  cyber(b, M, screen) {
    for (const [i, x] of [-9.3, -8.5, -7.7].entries()) rack(b, M, x, -6.35, 0, i);
    rack(b, M, -9.3, -3.9, 0, 4); rack(b, M, -8.5, -3.9, 0, 5);
    floorRing(b, M, -8.9, -3.7, 1.02);
    workstation(b, M, -6.75, -2.7, Math.PI, { monitors: 2, who: { shirt: 6, skin: 1, hair: 0 } });
    screen(2.0, 1.25, -6.7, 2.2, -6.98, 0, 'wall');
  },
  gateway(b, M, screen) {
    b.box(M.dark, 0.22, 2.3, 0.22, -4.9, 0, -3.4, 0.03); b.box(M.dark, 0.22, 2.3, 0.22, -3.1, 0, -3.4, 0.03);
    b.box(M.dark, 2.02, 0.2, 0.24, -4, 2.3, -3.4, 0.03);
    b.box(M.ledAmber, 1.58, 0.05, 0.26, -4, 2.25, -3.4, 0.01);
    b.slab(M.gateGlow, 1.58, 2.25, 0.02, -4, 0, -3.4);
    for (const z of [-2.75, -2.35, -1.95]) b.slab(M.ledAmber, 0.5, 0.012, 0.1, -4, 0.005, z);
    b.box(M.white, 0.5, 1.0, 0.4, -3.0, 0, -2.3, 0.04); b.box(M.screen, 0.4, 0.02, 0.28, -3.0, 1.0, -2.3, 0.006);
    person(b, M, -3.0, -1.75, Math.PI, { role: 'staff', shirt: 2, skin: 0, hair: 1, pants: 0 });
    rack(b, M, -5.0, -6.35, 0, 2); rack(b, M, -3.0, -6.35, 0, 6);
    screen(1.25, 1.0, -4, 2.45, -6.98, 0, 'wall');
  },
  aml(b, M, screen) {
    workstation(b, M, -1.25, -4.1, 0, { monitors: 2, who: { shirt: 0, skin: 2, hair: 0 } });
    workstation(b, M, 1.7, -4.1, 0, { monitors: 2, who: { shirt: 3, skin: 0, hair: 2 } });
    person(b, M, 0.9, -2.5, Math.PI, { role: 'staff', shirt: 6, skin: 1, hair: 3, pants: 0 });
    plant(b, M, -2.05, -6.4, 0.9);
    screen(3.0, 1.5, 0.25, 2.2, -6.98, 0, 'wall');
  },
  pragma(b, M, screen) {
    for (const x of [4.15, 9.05]) { b.box(M.dark, 1.0, 1.3, 0.05, x, 1.2, -6.96, 0.02); b.box(M.screen, 0.88, 1.18, 0.012, x, 1.26, -6.93, 0.004); }
    person(b, M, 4.6, -5.3, 0.5, { role: 'staff', shirt: 4, skin: 0, hair: 0, pants: 0 });
    b.cyl(M.white, 0.12, 0.3, 0.71, 7.2, 0, -3.5, 16); b.cyl(M.wood, 1.0, 1.0, 0.05, 7.2, 0.71, -3.5, 28);
    for (const [i, a] of [0.5, -1.1, 2.4].entries()) {
      const px = 7.2 + 1.36 * Math.sin(a), pz = -3.5 + 1.36 * Math.cos(a);
      chair(b, M, px, pz, a + Math.PI);
      person(b, M, px, pz, a + Math.PI, { seated: true, shirt: i + 1, skin: i, hair: i + 1, pants: i });
      b.box(M.metal, 0.3, 0.015, 0.22, 7.2 + 0.62 * Math.sin(a), 0.76, -3.5 + 0.62 * Math.cos(a), 0.005, a);
    }
    screen(3.4, 1.7, 6.6, 2.25, -6.98, 0, 'wall');
  },
  docs(b, M, screen) {
    // the document store: a row of database servers along the back wall
    for (const [i, z] of [-0.35, 0.4, 1.15, 1.9, 2.65, 3.4].entries()) rack(b, M, -9.45, z, Math.PI / 2, i + 7);
    dbStack(b, M, -7.55, 0.2); dbStack(b, M, -7.55, 1.05, 0.85);
    person(b, M, -8.55, 1.5, -Math.PI / 2, { role: 'staff', shirt: 5, skin: 0, hair: 1, pants: 1 });
    workstation(b, M, -8.3, 5.6, Math.PI, { who: { shirt: 1, skin: 2, hair: 0 } });
    b.box(M.paper, 0.3, 0.12, 0.22, -8.9, 0.76, 5.7, 0.01); b.box(M.paper, 0.3, 0.06, 0.22, -7.75, 0.76, 5.75, 0.01);
    b.box(M.wood, 0.5, 0.4, 0.4, -7.1, 0, 6.3, 0.02); b.box(M.wood, 0.5, 0.4, 0.4, -7.1, 0.4, 6.3, 0.02);
    screen(1.4, 0.95, -7.3, 1.6, 2.6, Q, 'totem');
  },
  voice(b, M, screen) {
    for (const [i, x] of [-5.05, -3.5].entries()) {
      workstation(b, M, x, 1.5, Math.PI, { w: 1.3, who: { shirt: i ? 0 : 4, skin: i, hair: i + 2 } });
      if (!hasModel('seated')) { // headset band on the code-built figure
        b.box(M.dark, 0.3, 0.035, 0.05, x, 1.44, 0.86, 0.015);
        b.box(M.dark, 0.05, 0.1, 0.08, x - 0.15, 1.3, 0.88, 0.02);
      }
    }
    b.box(M.sofaBlue, 0.07, 1.25, 1.1, -4.28, 0, 1.3, 0.03);
    plant(b, M, -3.0, -0.45, 0.85);
    screen(1.4, 0.95, -5.85, 1.6, -0.3, Q, 'totem');
  },
  marketing(b, M, screen) {
    workstation(b, M, -4.3, 5.5, 0, { w: 2.0, monitors: 2, who: { shirt: 1, skin: 0, hair: 2 } });
    person(b, M, -3.15, 4.3, -2.3, { role: 'staff', shirt: 3, skin: 2, hair: 0, pants: 2 });
    plant(b, M, -6.0, 6.45, 0.85);
    screen(1.4, 0.95, -5.85, 1.6, 3.7, Q, 'totem');
  },
  mobile(b, M, screen) {
    sofa(b, M, -0.55, -0.3, 0, 1.9);
    if (hasModel('sofa')) person(b, M, 0.35, 0.75, -0.9, { shirt: 2, skin: 0, hair: 1, pants: 2, phone: 'hand' });
    else person(b, M, -0.95, -0.22, 0, { seated: true, plain: true, shirt: 2, skin: 0, hair: 0, pants: 2, phone: 'hand' });
    sofa(b, M, 0.62, 1.55, -Math.PI / 2, 0.98, M.sofaBlue);
    b.cyl(M.dark, 0.04, 0.12, 0.34, -0.55, 0, 1.15, 10); b.cyl(M.wood, 0.46, 0.46, 0.04, -0.55, 0.34, 1.15, 24);
    person(b, M, -1.7, 2.2, 0.7, { shirt: 1, skin: 1, hair: 1, pants: 0, phone: 'hand' });
    screen(0.85, 1.3, -1.95, 1.62, -0.4, Q, 'totem');
  },
  kyc(b, M, screen) {
    workstation(b, M, 3.0, 5.15, Math.PI, { w: 1.8, who: { shirt: 6, skin: 0, hair: 0 } });
    b.box(M.dark, 0.3, 0.05, 0.22, 3.55, 0.76, 5.3, 0.01); b.box(M.paper, 0.2, 0.012, 0.13, 3.55, 0.81, 5.3, 0.004);
    person(b, M, 2.75, 6.15, Math.PI, { shirt: 3, skin: 2, hair: 0, pants: 1 });
    b.box(M.woodDark, 0.34, 0.26, 0.12, 3.15, 0, 6.2, 0.04); // briefcase
    screen(1.3, 0.9, 1.85, 1.6, 4.05, Q, 'totem');
  },
  copilot(b, M, screen) {
    b.box(M.white, 4.0, 1.05, 0.55, 7.5, 0, 1.0, 0.03); b.box(M.wood, 4.1, 0.05, 0.66, 7.5, 1.05, 1.0, 0.02);
    b.slab(M.glass, 0.04, 0.6, 0.5, 7.5, 1.1, 1.0);
    for (const [i, x] of [6.4, 8.6].entries()) {
      chair(b, M, x, 0.25, 0);
      person(b, M, x, 0.25, 0, { seated: true, shirt: i ? 2 : 0, skin: i ? 2 : 0, hair: i, pants: 0 });
      monitor(b, M, x + 0.45, 1.1, 0.95, Math.PI, 0.5);
      person(b, M, x, 1.9, Math.PI, { shirt: i ? 5 : 1, skin: i ? 0 : 1, hair: i + 2, pants: i + 1 });
    }
    b.box(M.woodDark, 3.2, 0.9, 0.4, 8.0, 0, -0.72, 0.02);
    screen(1.5, 1.0, 5.1, 1.85, -0.35, Q, 'totem');
  },
  fraud(b, M, screen) {
    workstation(b, M, 8.1, 4.75, Math.PI, { monitors: 2, who: { shirt: 2, skin: 1, hair: 0 } });
    person(b, M, 6.1, 5.5, 0.9, { shirt: 3, skin: 0, hair: 3, pants: 0, phone: 'ear' });
    plant(b, M, 9.5, 6.5, 0.85);
    screen(1.5, 1.0, 5.1, 1.7, 3.65, Q, 'totem');
  },
  security(b, M, screen) {
    atm(b, M, 7.2, 7.62, 0);
    person(b, M, 7.2, 8.45, Math.PI, { shirt: 6, skin: 1, hair: 0, pants: 0 });
    b.box(M.woodDark, 0.46, 0.3, 0.24, 5.75, 0, 9.75, 0.07); b.box(M.dark, 0.2, 0.08, 0.03, 5.75, 0.3, 9.75, 0.01);
    b.cyl(M.metal, 0.055, 0.07, 3.3, 9.3, 0, 9.95, 10);
    cctv(b, M, 9.3, 3.35, 9.95, -2.4);
    cctv(b, M, 0.25, 3.3, 7.3, 0);
    screen(1.25, 0.85, 8.95, 1.62, 8.1, Q, 'totem');
  },
};

export function buildBank(models = {}, { onChange = () => {} } = {}) {
  setModels(models);
  const M = createMats(onChange);
  const root = new THREE.Group();
  const hitRoot = new THREE.Group(); // never rendered, only raycast
  const zones = new Map();
  buildShell(M, root);

  ZONES.forEach((def, i) => {
    const [x0, z0, x1, z1] = def.rect;
    const [cx, cz] = zoneCenter(def);
    const w = x1 - x0, d = z1 - z0, base = def.outdoor ? PAVE : FLOOR;
    const group = new THREE.Group();
    group.name = `zone:${def.id}`;

    // the zone's floor: a scanned surface, tinted per zone; its emissive is the highlight
    const padMat = def.outdoor ? tiled('concrete_floor_worn_001', 2.2, '#d6cfc2', onChange)
      : TILED_ZONES.has(def.id) ? tiled('grey_tiles', 2.4, PAD_TONES[i % PAD_TONES.length], onChange)
        : tiled('wood_floor_worn', 2.0, PAD_TONES[i % PAD_TONES.length], onChange);
    padMat.emissive = new THREE.Color('#000000'); padMat.emissiveIntensity = 0;
    const pad = new THREE.Mesh(new THREE.BoxGeometry(w - 0.3, 0.03, d - 0.3), padMat);
    pad.position.set(cx, base + 0.015, cz);
    pad.receiveShadow = true;
    worldUV(pad);
    group.add(pad);

    const zone = { id: def.id, def, group, pad, screen: null, center: new THREE.Vector3(cx, base, cz), anchor: new THREE.Vector3(cx, base + (def.outdoor ? 2.5 : 2.9), cz) };
    const b = new Builder(M);
    b.push(0, base, 0);
    FURNISH[def.id](b, M, (sw, sh, x, y, z, rot, kind) => {
      if (kind === 'totem') totem(b, M, x, z, rot, sw, sh, y); else wallFrame(b, M, x, y, z, rot, sw, sh);
      const s = createScreen(def.id, sw, sh);
      s.mesh.position.set(x, base + y, z);
      s.mesh.rotation.y = rot;
      zone.screen = s;
    });
    b.pop();
    const built = b.build();
    built.traverse((o) => { if (o.isMesh) worldUV(o); });
    group.add(built);
    addPlacements(b, group);
    if (zone.screen) group.add(zone.screen.mesh);
    root.add(group);

    const hit = new THREE.Mesh(new THREE.BoxGeometry(w, 2.4, d), new THREE.MeshBasicMaterial());
    hit.position.set(cx, base + 1.2, cz);
    hit.userData.zoneId = def.id;
    hitRoot.add(hit);
    zones.set(def.id, zone);
  });
  hitRoot.updateMatrixWorld(true);

  return { root, hitRoot, zones, mats: M };
}
