# Credits

## Reference code (docs/threeui-hero, by Meng To, the Andon engine demo)
Copied into `web/`: `lib/geom.js`, `lib/highlight.js`, `styles/site.css`, `styles/glass-ui.css`.
No licence file ships with that folder, so check with the author before publishing this site publicly.

## Libraries
- three.js r170 and its addons, MIT (`web/vendor/three/LICENSE`); `RoomEnvironment.js` and `SkeletonUtils.js` fetched from unpkg at 0.170.0
- Inter and Newsreader fonts, SIL Open Font License (`web/styles/fonts/*-OFL.txt`)

## Generated 3D props and people (`web/assets/models/*.glb`)
Made on 2026-12-10 with Higgsfield: a source picture from GPT Image 2.6, lifted to a
textured GLB with SAM 3 3D Objects. Every person is fictional.

| Files | Subject |
| --- | --- |
| rack, atm, desk, sofa, tree, plant | furniture, database server rack, ATM, street tree, office plant |
| seated-1 … seated-6 | six seated bank staff in business suits |
| staff-manager, staff-senior, staff-officer | three standing staff in suits |
| customer-woman, -senior, -student, -coat, -polo, -denim | six customers |
| walk-banker, walk-guard | a banker and a security guard, rigged with a walk cycle (Meshy rigging, "Casual_Walk") |

Spend: round one 14 credits; round two 44 credits (15 source pictures at 0.75,
17 SAM models at 1, two rig-and-animate jobs at 8). Failed jobs were refunded.
Balance after: 9.76 credits.

## Textures (`web/assets/textures/`)
Poly Haven scans, CC0, copied from `docs/threeui-hero/engine/textures`: `wood_floor_worn`,
`grey_tiles`, `painted_plaster_wall`, `concrete_floor_worn_001`, `leafy_grass`
(https://polyhaven.com/a/<name>).

## Skills (`.claude/skills/`)
`build-mac-app-with-threejs`, `3d-realism-with-dream-loop`, `reverse-engineer-devices-and-apps`
from github.com/MengTo/Skills, MIT.

## Camera controls
The orbit, pan box and fly-to rig in `web/scene/stage.js` follow the tower explorer in
`AIConstructionSupervision/output/control-io-web/components/three/TowerModel.tsx`,
rewritten from React Three Fiber to plain three.js.
