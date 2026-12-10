// What a zone looks like while its product is active: a tinted floor, a pool
// of light, and a short four-stage scenario with data travelling to the AI
// Gateway and back. Runs only while playing, then the scene goes idle again.
import * as THREE from 'three';
import { STAGES } from './layout.js';
import { SCREENS } from './screens.js';

const TONE = { idle: '#f2b766', warn: '#f2b766', alert: '#ff5d4a', ok: '#5fd38a' };
const STAGE_SECONDS = 1.9;
const PACKETS = 5;

export function createFx(stage, bank, { reducedMotion = false } = {}) {
  const { scene } = stage;
  const light = new THREE.PointLight('#f2b766', 0, 8, 2);
  scene.add(light);

  const routeMat = new THREE.MeshBasicMaterial({ color: '#ffd59a', transparent: true, opacity: 0.5, toneMapped: false, depthWrite: false });
  const dotMat = new THREE.MeshBasicMaterial({ color: '#fff1d6', toneMapped: false });
  const dotGeo = new THREE.SphereGeometry(0.11, 10, 8);
  const dots = Array.from({ length: PACKETS }, () => { const m = new THREE.Mesh(dotGeo, dotMat); m.visible = false; scene.add(m); return m; });
  let route = null, curve = null;

  let active = null, playing = false, clock = 0, stageIdx = -1, onStage = null;

  const hubOf = (id) => bank.zones.get(id === 'gateway' ? 'cyber' : 'gateway').center;

  function setTone(zone, tone, k) {
    const c = TONE[tone] || TONE.idle;
    zone.pad.material.emissive.set(c);
    zone.pad.material.emissiveIntensity = k;
    light.color.set(c);
  }

  function clearRoute() {
    if (route) { scene.remove(route); route.geometry.dispose(); route = null; }
    curve = null;
    dots.forEach((d) => (d.visible = false));
  }

  function buildRoute(zone) {
    clearRoute();
    const a = zone.center.clone().setY(1.7), b = hubOf(zone.id).clone().setY(2.3);
    const mid = a.clone().lerp(b, 0.5).setY(3.2 + a.distanceTo(b) * 0.22);
    curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    route = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.028, 6, false), routeMat);
    route.visible = false;
    scene.add(route);
  }

  function applyStage(zone, name) {
    const tone = name === 'idle' ? 'idle' : SCREENS[zone.id].s[name][1];
    zone.screen?.set(name);
    setTone(zone, tone, name === 'idle' ? 0.28 : 0.42);
    if (route) route.visible = name === 'detect' || name === 'act';
  }

  function deactivate() {
    if (!active) return;
    const zone = bank.zones.get(active);
    zone.pad.material.emissiveIntensity = 0;
    zone.screen?.set('idle');
    light.intensity = 0;
    clearRoute();
    active = null; playing = false; stageIdx = -1;
  }

  function setActive(id, cb = null) {
    if (id === active) { if (id) replay(cb); return; }
    deactivate();
    if (!id || !bank.zones.has(id)) { stage.requestRender(); return; }
    active = id;
    const zone = bank.zones.get(id);
    light.position.set(zone.center.x, zone.center.y + 2.5, zone.center.z);
    light.intensity = 22;
    buildRoute(zone);
    replay(cb);
  }

  function replay(cb = onStage) {
    if (!active) return;
    onStage = cb;
    const zone = bank.zones.get(active);
    if (reducedMotion) {
      playing = false; stageIdx = STAGES.length - 1;
      applyStage(zone, STAGES[stageIdx]);
      onStage?.(stageIdx, true);
    } else {
      playing = true; clock = 0; stageIdx = -1;
      applyStage(zone, 'idle');
    }
    stage.requestRender();
  }

  stage.addTick((dt) => {
    if (!playing || !active) return false;
    const zone = bank.zones.get(active);
    clock += dt;
    const idx = Math.min(STAGES.length - 1, Math.floor(clock / STAGE_SECONDS));
    if (idx !== stageIdx) { stageIdx = idx; applyStage(zone, STAGES[idx]); onStage?.(idx, false); }
    const name = STAGES[stageIdx], local = clock / STAGE_SECONDS - stageIdx;
    zone.pad.material.emissiveIntensity = 0.36 + 0.14 * Math.sin(clock * 6);
    const moving = curve && (name === 'detect' || name === 'act');
    dots.forEach((d, i) => {
      d.visible = !!moving;
      if (!moving) return;
      let u = (local * 1.15 + i / PACKETS) % 1;
      if (name === 'act') u = 1 - u;
      d.position.copy(curve.getPoint(u));
    });
    if (clock >= STAGE_SECONDS * STAGES.length) {
      playing = false;
      zone.pad.material.emissiveIntensity = 0.34;
      dots.forEach((d) => (d.visible = false));
      if (route) route.visible = false;
      onStage?.(STAGES.length - 1, true);
      return false;
    }
    return true;
  });

  return { setActive, replay, get active() { return active; }, get playing() { return playing; } };
}
