// Boot: load the data, build the bank, wire hover and click between the 3D
// scene and the DOM. See CONTRACT.md for the shapes.
import { createUI } from './ui/app.js';

const params = new URLSearchParams(location.search);
const reducedMotion = params.has('motion') ? params.get('motion') === 'reduce' : window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
const load = (name) => fetch(new URL(`./data/${name}?v=4`, import.meta.url)).then((r) => { if (!r.ok) throw new Error(`${name}: ${r.status}`); return r.json(); });

const [data, strings] = await Promise.all([load('features.json'), load('i18n.json')]);
// Russian is the default; ?lang= or an earlier choice in the switcher overrides it.
const DEFAULT_LANG = 'ru';
const wanted = params.get('lang') || store.get('bank.lang.v2') || DEFAULT_LANG;
const lang = strings[wanted] ? wanted : DEFAULT_LANG;

let stage = null, bank = null, fx = null, npcs = null;
let hoverId = null, pinnedId = null, activeId = null, holding = false, clearTimer = 0;

const ui = createUI({
  features: data.features, rollout: data.rollout, strings, lang,
  onHover: setHover,
  onSelect: select,
  onReplay: () => { ui.setStage(-1, false); if (fx) fx.replay(onStage); else onStage(3, true); },
  onClose: () => { pinnedId = null; hoverId = null; resolve(); stage?.goHome(); },
  onView: (what) => { if (!stage) return; if (what === 'in') stage.zoomBy(0.72); else if (what === 'out') stage.zoomBy(1.38); else if (what === 'motion') stage.setMotion(!stage.motion); else stage.goHome(); },
  onHold: (on) => { holding = on; if (on) clearTimeout(clearTimer); else setHover(null); },
  onLang: (next) => { store.set('bank.lang.v2', next); requestAnimationFrame(relayout); },
});

function onStage(idx, done) { ui.setStage(idx, done); }

function resolve() {
  const next = hoverId ?? pinnedId;
  const changed = next !== activeId;
  activeId = next;
  ui.setActive(activeId, pinnedId);
  if (bank) {
    const group = (id) => (id ? bank.zones.get(id)?.group : null);
    stage.setOutline({ hover: hoverId && hoverId !== pinnedId ? group(hoverId) : null, select: group(pinnedId) });
    if (changed) fx.setActive(activeId, onStage);
  } else if (changed && activeId) onStage(3, true);
}

function setHover(id) {
  clearTimeout(clearTimer);
  if (id) { hoverId = id; resolve(); return; }
  // a short grace period, so moving from a zone to the panel doesn't drop it
  clearTimer = setTimeout(() => { if (holding) return; hoverId = null; resolve(); }, 240);
}

function select(id) {
  const was = pinnedId;
  pinnedId = id && id !== pinnedId ? id : null;
  if (!id) hoverId = null;
  resolve();
  // like the tower explorer: fly to what was picked, back out when it is released
  if (stage && bank) { if (pinnedId) stage.flyTo(bank.zones.get(pinnedId).center); else if (was) stage.goHome(); }
}

function relayout() {
  ui.invalidate();
  if (stage) stage.setInsets(ui.insets());
}

try {
  const [{ createStage }, { buildBank }, { createFx }, { loadModels, loadManifest }, { createNpcs }] = await Promise.all([import('./scene/stage.js'), import('./scene/bank.js'), import('./scene/fx.js'), import('./scene/assets.js'), import('./scene/npc.js')]);
  const lite = window.matchMedia('(max-width: 900px), (pointer: coarse)').matches;
  stage = createStage(document.getElementById('scene'), { reducedMotion, lite });
  const manifest = await loadManifest();
  bank = buildBank(await loadModels(manifest), { onChange: () => stage.requestRender() });
  stage.scene.add(bank.root);
  stage.setPicking(bank.hitRoot, [...bank.zones.values()].map((z) => ({ id: z.id, point: z.anchor })));
  fx = createFx(stage, bank, { reducedMotion });
  stage.on('anchors', (a) => ui.setAnchors(a));
  stage.on('hover', setHover);
  stage.on('select', select);
  stage.setInsets(ui.insets());
  stage.requestRender();
  stage.on('motion', (on) => ui.setMotion(on));
  if (params.get('motion') === 'off' || lite) stage.setMotion(false); // phones start still; the play button starts it
  ui.setMotion(stage.motion);
  npcs = createNpcs(stage, { walkers: manifest.walkers });
} catch (err) {
  console.error('[bank] 3D scene unavailable', err);
  document.body.classList.add('no-webgl');
  stage = bank = fx = null;
}

let resizeTimer = 0;
window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { ui.reassign(); relayout(); }, 120); });
window.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { const was = pinnedId; pinnedId = null; hoverId = null; resolve(); if (was) stage?.goHome(); document.activeElement?.blur?.(); } });
document.fonts?.ready.then(() => { ui.reassign(); relayout(); });

document.body.classList.add('is-loaded');
document.getElementById('stage').classList.add('is-ready');

// Handles for the headless check and for debugging.
window.__bank = {
  get frames() { return stage ? stage.frames : 0; },
  get state() { return { hoverId, pinnedId, activeId, playing: fx ? fx.playing : false, lang: ui.lang }; },
  zones: bank ? [...bank.zones.keys()] : [],
  hover: setHover, select, stage, fx,
  get npcs() { return npcs ? npcs.count : 0; },
};
