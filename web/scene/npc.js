// People in motion. Two kinds:
//  - every placed figure idles: a slow look-around, a shift of weight, breathing
//  - rigged figures walk a route, wait at each end, and walk back. There are
//    only two rigged models, so each is cloned onto several routes with its
//    own outfit colour (tint.js), height, mirror and pace.
// It all runs in one ambient tick (about 30 fps, see stage.js) and stops when
// motion is paused, the tab is hidden, or the visitor prefers reduced motion.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { actors } from './kit.js';
import { OUTFITS, tint } from './tint.js';

const BASE = new URL('../assets/models/', import.meta.url);

// Floor-plan routes in metres. Each stays clear of furniture and uses the door
// gaps. `who` is the rigged model, `outfit` an index into OUTFITS, `start` how
// far along the route the figure begins (0..1), `pace` scales the stride.
const ROUTES = {
  // from the entrance hall, across the lobby, into the AML room to the officer
  banker: { who: 'banker', points: [[-0.7, 6.3], [-0.7, 4.2], [1.5, 3.3], [1.45, 0.5], [0.45, -0.7], [0.2, -1.9]], waits: [3, 6], endYaw: [Math.PI * 0.9, 0.7] },
  // the guard's patrol along the front of the building
  guard: { who: 'guard', points: [[-9.6, 9.6], [4.3, 9.6]], waits: [5, 5], endYaw: [0, 0] },
  // a customer crosses the road, comes in, and waits by the mobile-banking totem
  visitor: { who: 'banker', outfit: 1, height: 1.76, start: 0.1, points: [[-1.4, 17.3], [-1.4, 8.6], [-1.15, 6.7], [-1.5, 4.9], [-1.55, 3.6]], waits: [4, 7], endYaw: [Math.PI, Math.PI] },
  // passers-by on the pavements
  kerb: { who: 'banker', outfit: 2, height: 1.84, mirror: true, start: 0.65, pace: 1.08, points: [[-13.0, 12.95], [12.2, 12.95]], waits: [2, 3], endYaw: [-Math.PI / 2, Math.PI / 2] },
  street: { who: 'banker', outfit: 3, height: 1.72, start: 0.25, pace: 0.92, points: [[13.8, 10.6], [-12.8, 10.6]], waits: [3, 2], endYaw: [Math.PI / 2, -Math.PI / 2] },
  side: { who: 'banker', outfit: 4, height: 1.8, mirror: true, start: 0.5, points: [[14.0, 12.3], [14.0, -8.8]], waits: [2, 4], endYaw: [0, Math.PI] },
};
const FLOOR = 0.22, PAVE = 0.1, ROAD = 0.03;
const indoors = (x, z) => x > -10 && x < 10 && z > -7 && z < 7.2;

const lerpAngle = (a, b, k) => a + (((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * k;

// Prepare a rigged GLB once: materials, and a clip whose hips stay in place.
// Returns the stride length per clip loop at 1.8 m tall, so each clone can
// walk at the speed its own legs move.
function prepare(gltf) {
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
    if ('roughness' in o.material) { o.material.roughness = Math.max(o.material.roughness, 0.8); o.material.metalness = 0; }
    if (o.material.map) o.material.map.anisotropy = 8;
  });
  const clip = gltf.animations[0];
  const arm = gltf.scene.getObjectByName('Armature');
  let stride = 0;
  for (const tr of clip.tracks) {
    if (!/Hips\.position$/.test(tr.name)) continue;
    const v = tr.values, n = v.length;
    stride = Math.hypot(v[n - 3] - v[0], v[n - 1] - v[2]) * (arm ? arm.scale.x : 1);
    for (let i = 0; i < n; i += 3) { v[i] = v[0]; v[i + 2] = v[2]; }
  }
  return { scene: gltf.scene, clip, stride };
}

class Walker {
  constructor(rig, def, route, first) {
    this.route = route;
    this.root = new THREE.Group();
    const body = first ? rig.scene : cloneSkinned(rig.scene);
    tint(body, route.outfit ? OUTFITS[route.outfit] : null);
    const k = (route.height || def.height || 1.8) / 1.8;
    body.scale.multiplyScalar(k);
    if (route.mirror) body.scale.x *= -1;
    this.root.add(body);
    const pace = route.pace || 1;
    this.speed = rig.stride > 0.3 ? (rig.stride * k / rig.clip.duration) * pace : (def.speed || 0.9) * pace;
    this.mixer = new THREE.AnimationMixer(body);
    this.action = this.mixer.clipAction(rig.clip);
    this.action.timeScale = pace;
    this.action.play();
    this.mixer.update((route.start || 0) * 7); // out of step with the others

    const pts = route.points.map(([x, z]) => new THREE.Vector2(x, z));
    this.pts = pts;
    this.cum = [0];
    for (let i = 1; i < pts.length; i++) this.cum.push(this.cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
    this.total = this.cum[this.cum.length - 1];
    this.s = this.total * (route.start ?? def.start ?? 0.3); this.dir = 1; this.state = 'walk'; this.timer = 0; this.weight = 1;
    this.yaw = this.heading();
    this.y = null;
    this.apply(1);
  }
  segment() {
    let i = 1;
    while (i < this.cum.length - 1 && this.s > this.cum[i]) i++;
    return i;
  }
  heading() {
    const i = this.segment(), a = this.pts[i - 1], b = this.pts[i];
    return Math.atan2((b.x - a.x) * this.dir, (b.y - a.y) * this.dir);
  }
  apply(ease) {
    const i = this.segment(), a = this.pts[i - 1], b = this.pts[i];
    const k = (this.s - this.cum[i - 1]) / Math.max(1e-6, this.cum[i] - this.cum[i - 1]);
    const x = a.x + (b.x - a.x) * k, z = a.y + (b.y - a.y) * k;
    // step up onto the plinth at the door, smoothly
    const y = indoors(x, z) ? FLOOR : z > 13.1 || x > 14.6 ? ROAD : PAVE;
    this.y = this.y === null ? y : this.y + (y - this.y) * ease;
    this.root.position.set(x, this.y, z);
    this.root.rotation.y = this.yaw;
  }
  update(dt) {
    let target;
    if (this.state === 'walk') {
      this.s += this.dir * this.speed * dt;
      const end = this.dir > 0 ? this.s >= this.total : this.s <= 0;
      if (end) {
        this.s = this.dir > 0 ? this.total : 0;
        this.state = 'wait';
        this.timer = this.route.waits[this.dir > 0 ? 1 : 0];
        this.waitYaw = this.route.endYaw[this.dir > 0 ? 1 : 0];
      }
      target = this.heading();
    } else {
      this.timer -= dt;
      target = this.waitYaw;
      if (this.timer <= 0) { this.dir *= -1; this.state = 'walk'; target = this.heading(); }
    }
    // ease the walk cycle out to the standing rest pose while waiting
    const want = this.state === 'walk' ? 1 : 0;
    this.weight += (want - this.weight) * (1 - Math.exp(-dt * 6));
    this.action.setEffectiveWeight(this.weight);
    this.mixer.update(dt * (0.25 + 0.75 * this.weight));
    this.yaw = lerpAngle(this.yaw, target, 1 - Math.exp(-dt * 5));
    this.apply(1 - Math.exp(-dt * 10));
  }
}

export function createNpcs(stage, { walkers = {} } = {}) {
  const loader = new GLTFLoader();
  const live = [];
  // walkers arrive in the background; the page never waits for them.
  // Each rigged model loads once and walks every route that names it.
  for (const [name, def] of Object.entries(walkers)) {
    const routes = Object.values(ROUTES).filter((r) => r.who === name);
    if (!routes.length) continue;
    loader.loadAsync(new URL(def.file, BASE).href).then((gltf) => {
      const rig = prepare(gltf);
      routes.forEach((route, i) => {
        const w = new Walker(rig, def, route, i === 0);
        stage.scene.add(w.root);
        live.push(w);
      });
      stage.requestRender();
    }).catch((err) => console.warn(`[bank] walker "${name}" unavailable`, err));
  }

  const local = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3();
  let time = 0;
  stage.addTick((dt) => {
    if (!stage.motion) return false;
    time += dt;
    for (const a of actors) {
      const t = time + a.phase * 5;
      // seated: a chair swivel and a lean; standing: looking around, shifting weight.
      // Big enough to read from the overview camera, slow enough to stay calm.
      if (a.seated) e.set(0.03 * Math.sin(t * 0.47 + 1), 0.16 * Math.sin(t * 0.29) + 0.06 * Math.sin(t * 0.83 + a.phase), 0, 'YXZ');
      else e.set(0.02 * Math.sin(t * 0.9), 0.42 * Math.sin(t * 0.21) + 0.14 * Math.sin(t * 0.57 + a.phase), 0.025 * Math.sin(t * 0.55 + 2), 'YXZ');
      local.compose(p, q.setFromEuler(e), sc.set(1, 1 + 0.004 * Math.sin(t * 1.7), 1));
      a.obj.matrix.multiplyMatrices(a.base, local);
      a.obj.matrixWorldNeedsUpdate = true;
    }
    for (const w of live) w.update(dt);
    return actors.length || live.length ? 'ambient' : false;
  });
  stage.requestRender();
  return { walkers: live, get count() { return actors.length + live.length; } };
}
