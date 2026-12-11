// The DOM side: product labels either side of the bank, pins anchored to the
// zones, leader lines between them, and the scenario panel at the bottom.
import { icon } from './icons.js';
import { STAGES } from '../scene/layout.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const SVG = 'http://www.w3.org/2000/svg';

export function createUI({ features, rollout, strings, lang: startLang, onHover, onSelect, onReplay, onClose, onLang, onHold, onView }) {
  const phone = window.matchMedia('(max-width: 900px)');
  const byId = new Map(features.map((f) => [f.id, f]));
  const cols = { l: $('col-l'), r: $('col-r') };
  const pinsEl = $('pins'), leaders = $('leaders'), panel = $('panel');
  let lang = startLang, activeId = null, pinnedId = null, anchors = null, assigned = false, rects = null;
  const t = (key) => key.split('.').reduce((o, k) => o?.[k], strings[lang]) ?? key;
  const L = (obj) => obj[lang] ?? obj.en;

  // labels, pins, leader lines
  const labels = new Map(), pins = new Map(), lines = new Map();
  const hoverable = (el, id) => {
    el.addEventListener('pointerenter', () => onHover(id));
    el.addEventListener('pointerleave', () => onHover(null));
    el.addEventListener('focus', () => onHover(id));
    el.addEventListener('blur', () => onHover(null));
    el.addEventListener('click', () => onSelect(id));
  };
  features.forEach((f, i) => {
    const label = document.createElement('button');
    label.type = 'button'; label.className = 'bk-label'; label.dataset.id = f.id;
    hoverable(label, f.id);
    labels.set(f.id, label);
    (i < features.length / 2 ? cols.l : cols.r).append(label);

    const pin = document.createElement('button');
    pin.type = 'button'; pin.className = 'bk-pin'; pin.dataset.id = f.id; pin.tabIndex = -1;
    pin.innerHTML = '<i></i>';
    hoverable(pin, f.id);
    pins.set(f.id, pin);
    pinsEl.append(pin);

    const path = document.createElementNS(SVG, 'path');
    lines.set(f.id, path);
    leaders.append(path);
  });

  function renderText() {
    document.documentElement.lang = lang;
    document.title = t('docTitle');
    for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
    for (const el of document.querySelectorAll('[data-t-aria]')) el.setAttribute('aria-label', t(el.dataset.tAria));
    for (const b of document.querySelectorAll('[data-lang]')) {
      const on = b.dataset.lang === lang;
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on);
    }
    for (const f of features) {
      labels.get(f.id).innerHTML = `<span class="bk-tile">${icon(f.icon)}</span><span class="bk-label__tt"><b>${esc(L(f.title))}</b><span>${esc(L(f.tagline))}</span></span>`;
      pins.get(f.id).setAttribute('aria-label', L(f.title));
    }
    $('rollout').innerHTML = rollout.map((r, i) => `<li><i>${i + 1}</i><span>${esc(L(r))}</span></li>`).join('');
    renderCase();
    rects = null;
  }

  function renderCase() {
    const f = byId.get(activeId);
    $('idle').hidden = !!f; $('case').hidden = !f;
    panel.classList.toggle('is-case', !!f);
    if (!f) return;
    $('case-tile').innerHTML = icon(f.icon, 20);
    $('case-title').textContent = L(f.title);
    $('case-tagline').textContent = L(f.tagline);
    $('case-control').textContent = L(f.control);
    $('case-close').hidden = pinnedId !== f.id;
    $('steps').innerHTML = L(f.scenario).map((s, i) => `<li class="bk-step is-wait" data-stage="${s.stage}"><b><i>${i + 1}</i>${esc(t('stage.' + s.stage))}</b><p>${esc(s.text)}</p></li>`).join('');
  }

  function setStage(idx, done) {
    [...$('steps').children].forEach((li, i) => {
      li.classList.toggle('is-wait', !done && i > idx);
      li.classList.toggle('is-now', !done && i === idx);
    });
    const now = $('steps').children[idx];
    if (now && phone.matches && !done) now.scrollIntoView({ block: 'nearest', inline: 'start', behavior: 'smooth' });
  }

  function setActive(id, pinned) {
    const changed = id !== activeId;
    activeId = id; pinnedId = pinned;
    for (const [fid, el] of labels) { el.classList.toggle('is-on', fid === id); el.classList.toggle('is-pinned', fid === pinned); el.setAttribute('aria-pressed', fid === pinned); }
    for (const [fid, el] of pins) { el.classList.toggle('is-on', fid === id); el.classList.toggle('is-pinned', fid === pinned); }
    for (const [fid, el] of lines) el.classList.toggle('is-on', fid === id);
    if (changed) renderCase(); else if (id) $('case-close').hidden = pinned !== id;
    if (changed && phone.matches && id) labels.get(id).scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }

  // Left column takes the six zones that sit furthest left on screen, each
  // column ordered top to bottom, so leader lines rarely cross.
  function assign(a) {
    const ids = features.map((f) => f.id).filter((id) => a[id]).sort((p, q) => a[p].x - a[q].x);
    if (ids.length !== features.length) return;
    const half = Math.ceil(ids.length / 2);
    const byY = (p, q) => a[p].y - a[q].y;
    ids.slice(0, half).sort(byY).forEach((id) => cols.l.append(labels.get(id)));
    ids.slice(half).sort(byY).forEach((id) => cols.r.append(labels.get(id)));
    assigned = true; rects = null;
  }

  function measure() {
    rects = new Map();
    for (const [id, el] of labels) {
      const tile = el.querySelector('.bk-tile').getBoundingClientRect();
      rects.set(id, { left: el.parentElement === cols.l, x0: tile.left, x1: tile.right, y: tile.top + tile.height / 2 });
    }
  }

  function setAnchors(a) {
    anchors = a;
    if (!assigned && !phone.matches) assign(a);
    for (const [id, pin] of pins) {
      const p = a[id];
      pin.hidden = !p || !p.visible;
      if (p) pin.style.translate = `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`;
    }
    if (phone.matches) return;
    if (!rects) measure();
    const order = { l: 0, r: 0 };
    for (const side of ['l', 'r']) for (const el of cols[side].children) {
      const id = el.dataset.id, r = rects.get(id), p = a[id], path = lines.get(id);
      if (!r || !p) { path.removeAttribute('d'); continue; }
      const k = order[side]++;
      const sx = r.left ? r.x1 + 6 : r.x0 - 6, dir = r.left ? 1 : -1;
      const ex = sx + dir * (14 + k * 9);
      const px = p.x + (p.x > ex ? -14 : 14);
      path.setAttribute('d', `M${sx.toFixed(1)} ${r.y.toFixed(1)}H${ex.toFixed(1)}V${p.y.toFixed(1)}H${px.toFixed(1)}`);
    }
  }

  // Free rectangle for the 3D building, in CSS pixels from each viewport edge.
  function insets() {
    const W = window.innerWidth, H = window.innerHeight;
    const top = $('copy').getBoundingClientRect().bottom + 8;
    if (phone.matches) return { top, bottom: H - $('rail').getBoundingClientRect().top + 8, left: 10, right: 10 };
    return {
      top,
      bottom: H - panel.getBoundingClientRect().top + 10,
      left: cols.l.getBoundingClientRect().right + 44,
      right: W - cols.r.getBoundingClientRect().left + 44,
    };
  }

  $('case-replay').addEventListener('click', () => onReplay());
  $('case-close').addEventListener('click', () => onClose());
  panel.addEventListener('pointerenter', () => onHold(true));
  panel.addEventListener('pointerleave', () => onHold(false));
  for (const b of document.querySelectorAll('[data-lang]')) b.addEventListener('click', () => { lang = b.dataset.lang; renderText(); onLang(lang); });
  $('case-replay').insertAdjacentHTML('afterbegin', icon('replay', 14));
  $('case-close').insertAdjacentHTML('afterbegin', icon('close', 14));
  $('brand-mark').innerHTML = icon('bank', 18, 1.8);
  for (const b of document.querySelectorAll('[data-view]')) { b.innerHTML = icon({ in: 'plus', out: 'minus', home: 'home', motion: 'pause' }[b.dataset.view], 15, 1.9); b.addEventListener('click', () => onView(b.dataset.view)); }
  renderText();

  return {
    setAnchors, setActive, setStage, insets,
    setMotion(on) { const b = document.querySelector('[data-view=motion]'); if (!b) return; b.innerHTML = icon(on ? 'pause' : 'play', 15, 1.9); b.setAttribute('aria-pressed', !on); },
    invalidate() { rects = null; if (anchors) setAnchors(anchors); },
    reassign() { assigned = false; rects = null; },
    get lang() { return lang; },
  };
}

export { STAGES };
