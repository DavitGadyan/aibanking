# Contract · v1 (2026-12-10)

What the data, the 3D scene and the page agree on. Later changes go in as dated sections; nothing is removed.

## 1. Data: `web/data/features.json`

```jsonc
{
  "features": [{
    "id": "fraud",                 // unique
    "zone": "fraud",               // a zone id from web/scene/layout.js
    "icon": "alert",               // a key in web/ui/icons.js
    "sop": 4,                      // point in the platform brief, or null for added products
    "title":   { "en": "", "ru": "", "hy": "" },
    "tagline": { "en": "", "ru": "", "hy": "" },
    "scenario": { "en": [ { "stage": "event" | "detect" | "act" | "human", "text": "" } ], "ru": [ ... ], "hy": [ ... ] },
    "control": { "en": "", "ru": "", "hy": "" }   // the human-control or limits line
  }],
  "rollout": [ { "en": "", "ru": "", "hy": "" } ]  // five phases
}
```

Rules:
- A scenario has exactly the four stages, in that order, in every language (`en`, `ru`, `hy`).
- Scenario values are illustrative. They are never product claims or measured results.
- PRAGMA is described as a research prototype. A fraud risk signal is never described as proof or as the sole ground for blocking.
- Interface strings live in `web/data/i18n.json`; `en`, `ru` and `hy` carry the same keys. Russian is the default language.

## 2. Zones: `web/scene/layout.js`

`ZONES: [{ id, rect: [x0, z0, x1, z1], outdoor? }]` in metres. The camera sits at +x +z; north and west are the tall back walls. Zones never overlap. Adding a product means: a zone here, a `FURNISH[id]` function in `bank.js`, a spec in `screens.js`, a feature in `features.json`. `npm test` fails if one is missing.

## 3. Scene API: `createStage(el, { reducedMotion })`

| Call | Effect |
| --- | --- |
| `setInsets({ top, right, bottom, left })` | free rectangle left by the overlay UI; the building is fitted inside it |
| `setPicking(hitRoot, [{ id, point }])` | hit boxes to raycast, anchors to project |
| `setOutline({ hover, select })` | outline the given zone groups |
| `flyTo(point, zoom)` · `goHome()` · `zoomBy(factor)` | smooth camera moves; any drag cancels them |
| `addTick(fn)` | `fn(dt)` runs each frame and returns `true` while it still animates |
| `requestRender()` | draw one frame |
| `frames` | frames drawn so far |

Events (`stage.on(type, fn)`): `hover` (zone id or null), `select` (zone id or null), `anchors` (`{ id: { x, y, visible } }` in client pixels, after each frame), `frame`.

The scene only reports gestures. `main.js` owns the state (`hoverId`, `pinnedId`) and tells the scene and the DOM what to show.

## 4. Rendering

On demand: 0 frames while nothing changes, none while the tab is hidden. Pin pulses are CSS, so they cost no frames. `window.__bank.frames` exposes the counter for checks.

## 5. Models: `web/assets/models/manifest.json`

`{ models: { name: { file, height | width | size: [x, y, z], rotY?, roughness? } } }`. Only listed files are requested. A model that fails to load is skipped and `kit.js` draws its code-built version.
