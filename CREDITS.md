# Credits

## Reference code (docs/threeui-hero, by Meng To, the Andon engine demo)
Copied into `web/`: `lib/geom.js`, `lib/highlight.js`, `styles/site.css`, `styles/glass-ui.css`.
No licence file ships with that folder, so check with the author before publishing this site publicly.

## Libraries
- three.js r170 and its addons, MIT (`web/vendor/three/LICENSE`)
- Inter and Newsreader fonts, SIL Open Font License (`web/styles/fonts/*-OFL.txt`)

## Generated 3D props (`web/assets/models/*.glb`)
Made on 2026-12-10 with Higgsfield: a source picture from GPT Image 2.6, lifted to a
textured GLB with SAM 3 3D Objects. The people are fictional.

| File | Subject | Triangles |
| --- | --- | --- |
| rack.glb | database server rack | 7,564 |
| atm.glb | ATM | 9,768 |
| desk.glb | office desk | 10,786 |
| seated.glb | seated office worker with chair | 8,414 |
| man.glb, woman.glb | standing figures | 5,952 / 5,634 |
| sofa.glb | lounge sofa | 13,266 |
| tree.glb | street tree | 17,288 |

Spend: 8 source pictures at 0.75 credits and 8 models at 1 credit, 14 credits in total
(one of the pictures, a desk with a chair, was not used).

## Skills (`.claude/skills/`)
`build-mac-app-with-threejs`, `3d-realism-with-dream-loop`, `reverse-engineer-devices-and-apps`
from github.com/MengTo/Skills, MIT.

## Camera controls
The orbit, pan box and fly-to rig in `web/scene/stage.js` follow the tower explorer in
`AIConstructionSupervision/output/control-io-web/components/three/TowerModel.tsx`,
rewritten from React Three Fiber to plain three.js.
