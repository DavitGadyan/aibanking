// People in motion. Two kinds:
//  - every placed figure idles: a slow look-around, a shift of weight, breathing
//  - rigged staff walk a route, wait at each end, and walk back
// It all runs in one ambient tick (about 30 fps, see stage.js) and stops when
// motion is paused, the tab is hidden, or the visitor prefers reduced motion.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { actors } from './kit.js';

const BASE = new URL('../assets/models/', import.meta.url);

// Floor-plan routes in metres. Each stays clear of furniture and uses the door gaps.
const ROUTES = {
  // from the entrance hall, across the lobby, into the AML room to the officer
  banker: { y: 0.22, points: [[-0.7, 6.3], [-0.7, 4.2], [1.5, 3.3], [1.45, 0.5], [0.45, -0.7], [0.2, -1.9]], waits: [3, 6], endYaw: [Math.PI * 0.9, 0.7] },
  // the guard's patrol along the front of the building
  guard: { y: 0.1, points: [[-9.6, 9.6], [4.3, 9.6]], waits: [5, 5], endYaw: [0, 0] },
};

const lerpAngle = (a, b, k) => a + (((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * k;

class Walker {
  constructor(gltf, def, route) {
    this.route = route;
    this.root = new THREE.Group();
    this.root.add(gltf.scene);
    gltf.scene.scale.multiplyScalar((def.height || 1.8) / 1.8);
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
      if ('roughness' in o.material) { o.material.roughness = Math.max(o.material.roughness, 0.8); o.material.metalness = 0; }
      if (o.material.map) o.material.map.anisotropy = 8;
    });
    // Take the stride speed from the clip's own root motion, then pin the hips
    // in place so the route (not the clip) moves the figure.
    const clip = gltf.animations[0];
    const arm = gltf.scene.getObjectByName('Armature');
    this.speed = def.speed || 0.9;
    for (const tr of clip.tracks) {
      if (!/Hips\.position$/.test(tr.name)) continue;
      const v = tr.values, n = v.length;
      const travel = Math.hypot(v[n - 3] - v[0], v[n - 1] - v[2]) * (arm ? arm.scale.x : 1) * gltf.scene.scale.x;
      if (travel > 0.3) this.speed = travel / clip.duration;
      for (let i = 0; i < n; i += 3) { v[i] = v[0]; v[i + 2] = v[2]; }
    }
    this.mixer = new THREE.AnimationMixer(gltf.scene);
    this.action = this.mixer.clipAction(clip);
    this.action.play();

    const pts = route.points.map(([x, z]) => new THREE.Vector2(x, z));
    this.pts = pts;
    this.cum = [0];
    for (let i = 1; i < pts.length; i++) this.cum.push(this.cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
    this.total = this.cum[this.cum.length - 1];
    this.s = this.total * (def.start ?? 0.3); this.dir = 1; this.state = 'walk'; this.timer = 0; this.weight = 1;
    this.yaw = this.heading();
    this.apply();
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
  apply() {
    const i = this.segment(), a = this.pts[i - 1], b = this.pts[i];
    const k = (this.s - this.cum[i - 1]) / Math.max(1e-6, this.cum[i] - this.cum[i - 1]);
    this.root.position.set(a.x + (b.x - a.x) * k, this.route.y, a.y + (b.y - a.y) * k);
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
    this.apply();
  }
}

export function createNpcs(stage, { walkers = {} } = {}) {
  const loader = new GLTFLoader();
  const live = [];
  // walkers arrive in the background; the page never waits for them
  for (const [name, def] of Object.entries(walkers)) {
    const route = ROUTES[def.route || name];
    if (!route) continue;
    loader.loadAsync(new URL(def.file, BASE).href).then((gltf) => {
      const w = new Walker(gltf, def, route);
      stage.scene.add(w.root);
      live.push(w);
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
      if (a.seated) e.set(0.016 * Math.sin(t * 0.47 + 1), 0.07 * Math.sin(t * 0.31) + 0.03 * Math.sin(t * 0.83 + a.phase), 0, 'YXZ');
      else e.set(0.012 * Math.sin(t * 0.9), 0.17 * Math.sin(t * 0.23) + 0.07 * Math.sin(t * 0.61 + a.phase), 0.012 * Math.sin(t * 0.55 + 2), 'YXZ');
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
