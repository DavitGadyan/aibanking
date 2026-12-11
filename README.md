# aibanking

AI Banking Integration: a one-page 3D explorer of an AI-powered bank. Twelve AI products, each a zone of the branch. Hover a zone, pin or label to see a worked example; click to keep it open.

```bash
npm run dev    # http://127.0.0.1:8741/  (needs Python 3; any static server works)
npm test       # data and wiring checks
```

- `index.html`, `web/main.js`: the page and its wiring
- `web/scene/`: the three.js bank (`layout.js` zones, `bank.js` building, `kit.js` props, `screens.js` in-scene screens, `fx.js` scenarios, `stage.js` camera and render loop)
- `web/ui/`, `web/styles/`: labels, pins, scenario panel
- `web/data/`: products and interface text in Russian (the default), English and Armenian
- `CONTRACT.md`: data shapes and the scene API · `CREDITS.md`: sources and licences

Controls: drag to turn, right-drag or two fingers to pan, scroll or pinch to zoom; the nav has zoom, reset and pause-movement buttons. URL options: `?lang=en` or `?lang=hy` (Russian is the default), `?motion=off`, `?motion=reduce`, `?quality=low|high`.
