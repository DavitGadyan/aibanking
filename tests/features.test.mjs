// Data checks, in the spirit of Andon's "35 of 35 lights" test: every product
// is wired to a zone, a screen, an icon and every language.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { ZONES, STAGES, BUILDING } from '../web/scene/layout.js';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const data = JSON.parse(read('web/data/features.json'));
const strings = JSON.parse(read('web/data/i18n.json'));
const LANGS = ['en', 'ru', 'hy'];

test('twelve products, each with its own zone', () => {
  assert.equal(data.features.length, 12);
  const zoneIds = ZONES.map((z) => z.id);
  assert.equal(new Set(zoneIds).size, zoneIds.length);
  for (const f of data.features) assert.ok(zoneIds.includes(f.zone), `${f.id}: zone ${f.zone} missing from layout.js`);
  assert.deepEqual([...new Set(data.features.map((f) => f.zone))].sort(), [...zoneIds].sort());
});

test('every product has the four stages, in order, in every language', () => {
  for (const f of data.features) for (const lang of LANGS) {
    for (const key of ['title', 'tagline', 'control']) assert.ok(f[key][lang]?.trim(), `${f.id}.${key}.${lang}`);
    assert.deepEqual(f.scenario[lang].map((s) => s.stage), STAGES, `${f.id}.scenario.${lang}`);
    for (const s of f.scenario[lang]) assert.ok(s.text.trim().length > 20, `${f.id}.${lang}.${s.stage} is too short`);
  }
});

test('the required products are present', () => {
  const ids = data.features.map((f) => f.id);
  for (const id of ['fraud', 'aml', 'kyc', 'cyber', 'gateway', 'security']) assert.ok(ids.includes(id), id);
  assert.deepEqual(data.features.map((f) => f.sop).filter(Boolean).sort(), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(data.rollout.length, 5);
});

test('every product has a furnished zone, a screen and an icon in the code', () => {
  const bank = read('web/scene/bank.js'), screens = read('web/scene/screens.js'), icons = read('web/ui/icons.js');
  for (const f of data.features) {
    assert.match(bank, new RegExp(`\\n  ${f.zone}\\(b, M, screen\\)`), `${f.zone}: no furnish function`);
    assert.match(screens, new RegExp(`\\n  ${f.zone}: \\{ title:`), `${f.zone}: no screen spec`);
    assert.match(icons, new RegExp(`\\n  ${f.icon}: '`), `${f.id}: icon ${f.icon} missing`);
  }
  for (const stage of ['idle', ...STAGES]) assert.equal(screens.split(`    ${stage}: [`).length - 1, 12, `screen stage ${stage}`);
});

test('zones do not overlap, and indoor zones sit inside the building', () => {
  for (const [i, a] of ZONES.entries()) {
    const [ax0, az0, ax1, az1] = a.rect;
    assert.ok(ax1 > ax0 && az1 > az0, a.id);
    if (!a.outdoor) assert.ok(ax0 >= BUILDING.x0 && ax1 <= BUILDING.x1 && az0 >= BUILDING.z0 && az1 <= BUILDING.z1, `${a.id} outside the building`);
    for (const b of ZONES.slice(i + 1)) {
      const [bx0, bz0, bx1, bz1] = b.rect;
      assert.ok(ax1 <= bx0 || bx1 <= ax0 || az1 <= bz0 || bz1 <= az0, `${a.id} overlaps ${b.id}`);
    }
  }
});

test('every language has the same interface strings and a switcher button, and the page uses only known keys', () => {
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}`]));
  assert.deepEqual(Object.keys(strings).sort(), [...LANGS].sort());
  for (const lang of LANGS) assert.deepEqual(keys(strings[lang]).sort(), keys(strings.en).sort(), lang);
  const html = read('index.html');
  for (const lang of LANGS) assert.ok(html.includes(`data-lang="${lang}"`), `no switcher button for ${lang}`);
  for (const [, key] of html.matchAll(/data-t(?:-aria)?="([^"]+)"/g)) assert.ok(keys(strings.en).includes(key), `index.html uses unknown key ${key}`);
});

test('every model in the manifest exists on disk', () => {
  const manifest = JSON.parse(read('web/assets/models/manifest.json'));
  for (const [name, def] of Object.entries(manifest.models)) assert.ok(existsSync(new URL(`web/assets/models/${def.file}`, root)), `${name}: ${def.file}`);
  for (const [name, def] of Object.entries(manifest.walkers || {})) {
    assert.ok(existsSync(new URL(`web/assets/models/${def.file}`, root)), `${name}: ${def.file}`);
    assert.match(read('web/scene/npc.js'), new RegExp(`\\n  ${def.route}: \\{`), `${name}: route ${def.route} missing`);
  }
  const groups = Object.values(manifest.models).map((m) => m.group).filter(Boolean);
  for (const g of ['seated', 'staff', 'customer']) assert.ok(groups.filter((x) => x === g).length >= 3, `need at least three "${g}" figures`);
});
