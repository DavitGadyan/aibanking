# Textures

All textures here are scans from [Poly Haven](https://polyhaven.com), released under **CC0** (public domain). Each folder holds the 1K colour, OpenGL normal, roughness and AO maps as JPEG.

| Folder | Source | How it got here |
| --- | --- | --- |
| `painted_plaster_wall` | https://polyhaven.com/a/painted_plaster_wall | Poly Haven 1K JPEGs, MD5-checked (`polyhaven-downloads.json`), 27 Nov 2026 |
| `wood_floor` | https://polyhaven.com/a/wood_floor | same |
| `grey_tiles` | https://polyhaven.com/a/grey_tiles | same |
| `wood_floor_worn` | https://polyhaven.com/a/wood_floor_worn | same (the room floors) |
| `concrete_floor_worn_001` | https://polyhaven.com/a/concrete_floor_worn_001 | same |
| `leafy_grass` | https://polyhaven.com/a/leafy_grass | resized to 1K from the 2K Poly Haven set already on disk (MD5-verified at download there) |
| `brown_mud` | https://polyhaven.com/a/brown_mud | same |
| `bark_brown_02` | https://polyhaven.com/a/bark_brown_02 | same |

## Sky (`sky/`)

The sky and the land past the plot are CC0 HDRIs from [Poly Haven](https://polyhaven.com), all of one place (Qwantani), one per time-of-day stop. The HDRIs were downloaded as Radiance `.hdr` files and MD5-checked (`polyhaven-downloads.json`). `.dream-loop/roofsky/hdri.py` then made two 8-bit JPEGs from each: `<name>-sky.jpg`, the whole sphere at 2048 x 1024, and `<name>-band.jpg`, the horizon from -10 to +30 degrees at the source's full width. Both are encoded y = x / (1 + x) with x = radiance x k (see `HDRI` in `lib/sky.js`). The source files are not kept here.

| Stop | Files | Source |
| --- | --- | --- |
| sunrise | `qwantani_sunrise-*.jpg` | https://polyhaven.com/a/qwantani_sunrise (8K) |
| afternoon | `qwantani_afternoon-*.jpg` | https://polyhaven.com/a/qwantani_afternoon (8K) |
| sunset | `qwantani_sunset-*.jpg` | https://polyhaven.com/a/qwantani_sunset (8K) |
| blue hour | `qwantani_dusk_2-*.jpg` | https://polyhaven.com/a/qwantani_dusk_2 (4K) |
| night | `qwantani_moon_noon-*.jpg` | https://polyhaven.com/a/qwantani_moon_noon (4K) |
