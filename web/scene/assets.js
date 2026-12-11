// Optional realistic props (GLB). The manifest lists what exists, so a file
// that isn't there is never requested. Anything that fails to load is simply
// left out, and kit.js draws its code-built version instead.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const BASE = new URL('../assets/models/', import.meta.url);

function normalise(scene, def) {
  // pivot turns the model to face +z; inner then scales and centres it
  const pivot = new THREE.Group();
  pivot.add(scene);
  pivot.rotation.y = def.rotY || 0;
  const inner = new THREE.Group();
  inner.add(pivot);
  inner.updateMatrixWorld(true);
  let box = new THREE.Box3().setFromObject(inner);
  const size = box.getSize(new THREE.Vector3());
  // scale by height, by the largest footprint side (`width`), or to an exact box (`size`)
  const k = def.width ? def.width / Math.max(size.x, size.z) : def.height / size.y;
  if (def.size) inner.scale.set(def.size[0] / size.x, def.size[1] / size.y, def.size[2] / size.z); // exact box, metres
  else inner.scale.setScalar(k);
  inner.updateMatrixWorld(true);
  box = new THREE.Box3().setFromObject(inner);
  const c = box.getCenter(new THREE.Vector3());
  inner.position.set(-c.x, -box.min.y, -c.z);
  inner.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if ('metalness' in m) { m.metalness = Math.min(m.metalness, def.metalness ?? 0.1); m.roughness = Math.max(m.roughness, def.roughness ?? 0.55); }
      if (m.map) m.map.anisotropy = 8;
      if (def.emissive && m.map) { m.emissive = new THREE.Color('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = def.emissive; }
    }
  });
  const root = new THREE.Group();
  root.add(inner);
  root.name = `model:${def.name}`;
  root.userData.group = def.group || null;
  return root;
}

export async function loadManifest() {
  try {
    const r = await fetch(new URL('manifest.json', BASE));
    return r.ok ? await r.json() : {};
  } catch { return {}; }
}

export async function loadModels(manifest = {}, { timeout = 15000 } = {}) {
  const out = {};
  const loader = new GLTFLoader();
  const late = new Promise((res) => setTimeout(res, timeout, null));
  await Promise.all(Object.entries(manifest.models || {}).map(async ([name, def]) => {
    try {
      const gltf = await Promise.race([loader.loadAsync(new URL(def.file, BASE).href), late]);
      if (gltf) out[name] = normalise(gltf.scene, { name, ...def });
    } catch (err) { console.warn(`[bank] model "${name}" unavailable, using the built-in one`, err); }
  }));
  return out;
}
