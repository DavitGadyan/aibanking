// Renderer, camera, lights and the on-demand render loop. Nothing is drawn
// while nothing changes: requestRender() schedules one frame, and a frame only
// asks for another while a tick or the camera is still moving.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Highlight, silhouetteParts } from '../lib/highlight.js';

const VIEW = { azimuth: 0.74, polar: 0.93 };
const FIT_BOX = new THREE.Box3(new THREE.Vector3(-11.2, 0, -7.6), new THREE.Vector3(11.6, 3.7, 11.2));

export function createStage(container, { reducedMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;cursor:grab';
  container.append(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 400);

  // dusk: a warm key with shadows, a cool fill, warm pools inside
  scene.add(new THREE.HemisphereLight('#aebbe0', '#3a2c20', 0.55));
  const key = new THREE.DirectionalLight('#ffdcb0', 3.3);
  key.position.set(-9, 24, 15);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 70 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
  scene.add(key);
  const fill = new THREE.DirectionalLight('#8fa8ff', 0.4);
  fill.position.set(16, 12, -8);
  scene.add(fill);
  for (const [x, z] of [[-7.6, -4], [0.2, -4], [6.6, -4], [-6, 3], [-0.4, 3], [7.2, 3]]) {
    const p = new THREE.PointLight('#ffc98a', 22, 11, 2);
    p.position.set(x, 3.0, z);
    scene.add(p);
  }

  const controls = new OrbitControls(camera, canvas);
  // Drag to orbit, right-drag or two fingers to pan across the floor, wheel or
  // pinch to zoom toward the cursor. Same set-up as the control.io tower
  // explorer (AIConstructionSupervision): damped orbit, ground-plane panning,
  // a pan box, and a camera rig that flies to a target and yields to any drag.
  controls.enablePan = true;
  controls.screenSpacePanning = false;
  controls.panSpeed = 0.6;
  controls.enableDamping = !reducedMotion;
  controls.dampingFactor = 0.08;
  controls.rotateSpeed = 0.5;
  controls.zoomSpeed = 0.8;
  controls.zoomToCursor = true;
  controls.minPolarAngle = 0.3; controls.maxPolarAngle = 1.25;
  controls.minAzimuthAngle = VIEW.azimuth - 1.2; controls.maxAzimuthAngle = VIEW.azimuth + 1.2;
  const PAN_BOX = new THREE.Box3(new THREE.Vector3(-11, 0, -8), new THREE.Vector3(11, 3, 11));
  const home = { pos: new THREE.Vector3(), target: new THREE.Vector3(), distance: 60 };
  let goal = null;

  const listeners = new Map();
  const ticks = new Set();
  const raycaster = new THREE.Raycaster();
  const v = new THREE.Vector3();
  let insets = { top: 0, right: 0, bottom: 0, left: 0 };
  let raf = 0, last = 0, hidden = document.hidden, disposed = false;
  let hitRoot = null, anchors = [], hoverId = null, dragging = false;
  let highlight = null, hoverParts = [], selectParts = [];
  try { highlight = new Highlight(renderer, '#ffcf8a'); } catch (e) { console.warn('[bank] outline unavailable', e); }

  const api = {
    scene, camera, renderer, controls, canvas, frames: 0,
    on(type, fn) { (listeners.get(type) || listeners.set(type, new Set()).get(type)).add(fn); return api; },
    addTick(fn) { ticks.add(fn); },
    requestRender, setInsets, project, resetView: fit,
    // camera rig: smooth moves that any user drag cancels
    flyTo(point, zoom = 0.76) {
      const target = new THREE.Vector3(point.x, 1.2, point.z).clamp(PAN_BOX.min, PAN_BOX.max);
      const dir = camera.position.clone().sub(controls.target).normalize();
      setGoal(target.clone().addScaledVector(dir, home.distance * zoom), target);
    },
    goHome() { setGoal(home.pos.clone(), home.target.clone()); },
    zoomBy(factor) {
      const off = camera.position.clone().sub(controls.target);
      const d = THREE.MathUtils.clamp(off.length() * factor, controls.minDistance, controls.maxDistance);
      setGoal(controls.target.clone().add(off.setLength(d)), controls.target.clone());
    },
    // close-up for screenshots and scoring rounds; resetView() undoes it
    inspect(x, y, z, distance = 9, azimuth = VIEW.azimuth, polar = VIEW.polar) {
      camera.clearViewOffset();
      controls.minDistance = 1; controls.maxDistance = 400;
      controls.target.set(x, y, z);
      camera.position.set(x + distance * Math.sin(polar) * Math.sin(azimuth), y + distance * Math.cos(polar), z + distance * Math.sin(polar) * Math.cos(azimuth));
      camera.updateProjectionMatrix(); controls.update(); requestRender();
    },
    setPicking(root, list) { hitRoot = root; anchors = list; },
    setOutline({ hover = null, select = null } = {}) {
      hoverParts = hover ? silhouetteParts([hover]) : [];
      selectParts = select ? silhouetteParts([select]) : [];
      requestRender();
    },
    dispose() { disposed = true; cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); renderer.dispose(); },
  };
  const emit = (type, payload) => listeners.get(type)?.forEach((fn) => fn(payload));

  function setGoal(pos, target) {
    if (reducedMotion) { camera.position.copy(pos); controls.target.copy(target); controls.update(); goal = null; }
    else goal = { pos, target };
    requestRender();
  }

  function requestRender() {
    if (hidden || disposed || raf) return;
    raf = requestAnimationFrame(frame);
  }

  function frame(t) {
    raf = 0;
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
    last = t;
    let busy = false;
    for (const tick of ticks) if (tick(dt, t)) busy = true;
    if (goal) {
      const k = 1 - Math.exp(-dt * 4.2);
      camera.position.lerp(goal.pos, k);
      controls.target.lerp(goal.target, k);
      if (camera.position.distanceTo(goal.pos) < 0.04 && controls.target.distanceTo(goal.target) < 0.04) goal = null; else busy = true;
    }
    if (controls.update()) busy = true;
    renderer.render(scene, camera);
    if (highlight && (hoverParts.length || selectParts.length)) {
      try { highlight.draw(camera, selectParts, hoverParts); } catch (e) { console.warn('[bank] outline failed', e); highlight = null; }
    }
    api.frames++;
    emitAnchors();
    emit('frame', api.frames);
    if (busy) requestRender(); else last = 0;
  }

  function project(p) {
    const r = canvas.getBoundingClientRect();
    v.copy(p).project(camera);
    return { x: r.left + (v.x * 0.5 + 0.5) * r.width, y: r.top + (1 - (v.y * 0.5 + 0.5)) * r.height, visible: v.z < 1 };
  }

  function emitAnchors() {
    if (!anchors.length) return;
    const out = {};
    for (const a of anchors) out[a.id] = project(a.point);
    emit('anchors', out);
  }

  // Fit the building inside the free rectangle left by the overlay UI, then
  // shift the picture with a view offset so the building sits in that rectangle.
  function extent() {
    camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < 8; i++) {
      v.set(i & 1 ? FIT_BOX.max.x : FIT_BOX.min.x, i & 2 ? FIT_BOX.max.y : FIT_BOX.min.y, i & 4 ? FIT_BOX.max.z : FIT_BOX.min.z).project(camera);
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
    }
    return { x0, x1, y0, y1 };
  }

  function fit() {
    const W = container.clientWidth, H = container.clientHeight;
    if (!W || !H) return;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.clearViewOffset();
    const rw = Math.max(160, W - insets.left - insets.right), rh = Math.max(140, H - insets.top - insets.bottom);
    const target = FIT_BOX.getCenter(new THREE.Vector3()); target.y = 1.2;
    const dir = new THREE.Vector3(Math.sin(VIEW.polar) * Math.sin(VIEW.azimuth), Math.cos(VIEW.polar), Math.sin(VIEW.polar) * Math.cos(VIEW.azimuth));
    const place = (d) => { camera.position.copy(target).addScaledVector(dir, d); camera.lookAt(target); return extent(); };
    let lo = 12, hi = 320;
    for (let i = 0; i < 26; i++) {
      const d = (lo + hi) / 2, e = place(d);
      if (((e.x1 - e.x0) / 2) * W <= rw && ((e.y1 - e.y0) / 2) * H <= rh) hi = d; else lo = d;
    }
    const e = place(hi);
    const cx = (((e.x0 + e.x1) / 2) * 0.5 + 0.5) * W, cy = (1 - (((e.y0 + e.y1) / 2) * 0.5 + 0.5)) * H;
    camera.setViewOffset(W, H, cx - (insets.left + rw / 2), cy - (insets.top + rh / 2), W, H);
    controls.target.copy(target);
    controls.minDistance = hi * 0.22; controls.maxDistance = hi * 1.25;
    goal = null;
    home.pos.copy(camera.position); home.target.copy(target); home.distance = hi;
    controls.update();
    requestRender();
  }

  function setInsets(next) {
    const same = ['top', 'right', 'bottom', 'left'].every((k) => Math.abs((next[k] || 0) - insets[k]) < 1);
    if (same) return;
    insets = { top: next.top || 0, right: next.right || 0, bottom: next.bottom || 0, left: next.left || 0 };
    fit();
  }

  function pick(ev) {
    if (!hitRoot) return null;
    const r = canvas.getBoundingClientRect();
    raycaster.setFromCamera({ x: ((ev.clientX - r.left) / r.width) * 2 - 1, y: -((ev.clientY - r.top) / r.height) * 2 + 1 }, camera);
    const hit = raycaster.intersectObjects(hitRoot.children, false)[0];
    return hit ? hit.object.userData.zoneId : null;
  }

  function setHover(id) {
    if (id === hoverId) return;
    hoverId = id;
    canvas.style.cursor = id ? 'pointer' : 'grab';
    emit('hover', id);
  }

  let down = null, pending = null, pickRaf = 0;
  canvas.addEventListener('pointerdown', (ev) => { down = { x: ev.clientX, y: ev.clientY, t: performance.now() }; dragging = false; });
  canvas.addEventListener('pointermove', (ev) => {
    if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 5) dragging = true;
    if (ev.pointerType === 'touch' || (down && dragging)) return;
    pending = ev;
    if (!pickRaf) pickRaf = requestAnimationFrame(() => { pickRaf = 0; if (pending) setHover(pick(pending)); });
  });
  canvas.addEventListener('pointerleave', () => { pending = null; setHover(null); });
  window.addEventListener('pointerup', (ev) => {
    if (down && !dragging && ev.target === canvas && performance.now() - down.t < 700) emit('select', pick(ev));
    down = null; dragging = false;
  });

  controls.addEventListener('start', () => { goal = null; });
  controls.addEventListener('change', () => {
    if (!goal) { // keep panning inside the plot
      const t = controls.target, c = t.clone().clamp(PAN_BOX.min, PAN_BOX.max);
      if (!c.equals(t)) { camera.position.add(c.clone().sub(t)); t.copy(c); }
    }
    requestRender();
  });
  document.addEventListener('visibilitychange', () => { hidden = document.hidden; if (!hidden) requestRender(); });
  const ro = new ResizeObserver(fit);
  ro.observe(container);
  fit();
  return api;
}
