# Sky Viewer (`src/sky_viewer`)

Interactive gigapixel astronomical image viewer inspired by **Aladin Lite**, **ESASky**, **WorldWide Telescope**, and the **Legacy Survey Sky Browser**.

Designed to handle massive color-composite mosaics (~700 MB+, 3+ gigapixels) smoothly using streaming Deep Zoom Image (DZI) pyramids.

## Architecture

- **Backend (`backend/`)**: FastAPI + `pyvips` (`libvips` C engine). Reads gigapixel headers in <1 ms and streams images row-by-row with low RAM to generate Deep Zoom tile pyramids (`data/tiles/<image_id>/`) and thumbnails.
- **Frontend (`frontend/`)**: TypeScript + React + Vite + **OpenSeadragon** deep-zoom viewport with:
  - Progressive multi-resolution pan/zoom and overview minimap
  - Live cursor `(X, Y)` coordinates, viewport FOV, zoom scale, and dynamic pixel scale bar
  - Real-time image stretch & astronomical color presets (Brightness, Contrast, Saturation, Negative Sky, H-α, O-III, Luminance)
  - Interactive pixel-distance **Ruler** and exportable **Coordinate Pins** (JSON) for downstream apps (star counting, object detection)

## Local Development

### 1. Pre-generate Deep Zoom tiles (recommended for 700 MB+ images)

```bash
.venv/bin/python src/sky_viewer/backend/scripts/generate_tiles.py
```

*(You can also trigger tiling directly from the web UI.)*

### 2. Start the FastAPI backend

```bash
.venv/bin/uvicorn app.main:app --app-dir src/sky_viewer/backend --reload --port 8000
```

### 3. Start the React + TypeScript frontend

```bash
npm --prefix src/sky_viewer/frontend run dev
```

Open **http://localhost:5173** in your browser.

## Deploying to Google Cloud Platform (GCP)

For gigapixel imagery in production, the recommended architecture on GCP is **Cloud Storage (GCS) + Cloud CDN** for the static Deep Zoom tiles, and **Cloud Run** for the containerized FastAPI + React app:

1. **Generate tiles locally** (or in a Cloud Run Job):
   ```bash
   .venv/bin/python src/sky_viewer/backend/scripts/generate_tiles.py
   ```
2. **Upload tiles to a GCS bucket** (with CORS enabled for your Cloud Run origin):
   ```bash
   gcloud storage cp -r data/tiles gs://<YOUR_BUCKET>/tiles
   ```
3. **Build & deploy the container to Cloud Run**:
   ```bash
   docker build -f src/sky_viewer/Dockerfile -t gcr.io/<PROJECT_ID>/sky-viewer .
   docker push gcr.io/<PROJECT_ID>/sky-viewer
   gcloud run deploy sky-viewer \
     --image gcr.io/<PROJECT_ID>/sky-viewer \
     --region us-central1 \
     --allow-unauthenticated \
     --set-env-vars SKY_VIEWER_TILES_BASE_URL=https://storage.googleapis.com/<YOUR_BUCKET>/tiles
   ```
