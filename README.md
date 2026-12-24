# cosmic_sandbox

Building AI-powered apps and cosmic simulations to reveal the secrets of the Universe.

## Apps (`src/`)

| App | Path | Description |
| --- | --- | --- |
| **Sky Viewer** | [`src/sky_viewer`](src/sky_viewer/README.md) | Gigapixel astronomical image viewer (Python FastAPI + `libvips` Deep Zoom tiling + TypeScript/React + OpenSeadragon). |

## Data Layout (`data/`)

- `data/color_composite/` — High-resolution color-composite mosaics (git-ignored).
- `data/tiles/` — Generated Deep Zoom Image (DZI) tile pyramids and thumbnails (git-ignored).
