// Clothing recolour for repeated characters. The same generated person can
// appear two or three times, so later copies get a different outfit colour:
// texels that look like cloth (saturated and outside the skin/hair hues) are
// hue-shifted and re-saturated; skin, hair and white shirts stay as they are.
import * as THREE from 'three';

// a few outfits that read as different people from the overview camera
export const OUTFITS = [
  null,
  { hue: 0.45, sat: 0.9, val: 1.05 }, // navy -> brown / red -> teal
  { hue: 0, sat: 0.12, val: 0.85 }, // charcoal grey
  { hue: -0.28, sat: 1.1, val: 1.1 }, // navy -> green / red -> purple
  { hue: 0.32, sat: 1.0, val: 1.0 }, // navy -> burgundy
  { hue: 0, sat: 0.2, val: 1.6 }, // light grey
];

const cache = new WeakMap();

function make(src, o) {
  const m = src.clone();
  m.userData.tint = o;
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTint = { value: new THREE.Vector3(o.hue, o.sat, o.val) };
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
uniform vec3 uTint;
vec3 tRgb2hsv(vec3 c) {
  vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
  vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
  vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
  float d = q.x - min(q.w, q.y);
  return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + 1e-10)), d / (q.x + 1e-10), q.x);
}
vec3 tHsv2rgb(vec3 c) {
  vec3 p = abs(fract(c.xxx + vec3(1.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0);
  return c.z * mix(vec3(1.0), clamp(p - 1.0, 0.0, 1.0), c.y);
}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
{
  vec3 s = pow(max(diffuseColor.rgb, 0.0), vec3(1.0 / 2.2));
  vec3 h = tRgb2hsv(s);
  // skin and hair sit in the orange band; cloth is anything else with colour
  float skin = smoothstep(0.16, 0.11, h.x) + smoothstep(0.93, 0.98, h.x);
  float cloth = smoothstep(0.1, 0.22, h.y) * (1.0 - clamp(skin, 0.0, 1.0)) * smoothstep(0.92, 0.75, h.z * (1.0 - h.y));
  vec3 t = vec3(fract(h.x + uTint.x), clamp(h.y * uTint.y, 0.0, 1.0), clamp(h.z * uTint.z, 0.0, 1.0));
  s = mix(s, tHsv2rgb(t), cloth);
  diffuseColor.rgb = pow(s, vec3(2.2));
}`);
  };
  m.customProgramCacheKey = () => 'bank-tint';
  return m;
}

// recolour every mesh under obj (obj must already be its own clone)
export function tint(obj, outfit) {
  if (!outfit) return obj;
  obj.traverse((o) => {
    if (!o.isMesh) return;
    const one = (src) => {
      let per = cache.get(src);
      if (!per) cache.set(src, (per = new Map()));
      if (!per.has(outfit)) per.set(outfit, make(src, outfit));
      return per.get(outfit);
    };
    o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material);
  });
  return obj;
}
