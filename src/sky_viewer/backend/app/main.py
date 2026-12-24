"""FastAPI application for the Cosmic Sandbox Sky Viewer."""

from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from .astro import (
    AstroLookupResponse,
    ImageAstroGuide,
    get_astro_guide,
    lookup_sky_objects,
)
from .config import settings
from .models import ImageListResponse, ImageMetadata, TileJobResponse
from .tiler import tile_manager

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description="High-performance Deep Zoom tile server and API for gigapixel astronomical imagery.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check() -> dict[str, str]:
    """Health check endpoint for local dev and GCP Cloud Run probes."""
    return {"status": "ok", "app": settings.app_name}


@app.get("/api/images", response_model=ImageListResponse)
def list_images() -> ImageListResponse:
    """List all astronomical images discovered in data/color_composite or pre-tiled storage."""
    return ImageListResponse(
        images=tile_manager.list_images(),
        data_dir=str(settings.data_dir),
        tiles_dir=str(settings.tiles_dir),
    )


@app.get("/api/images/{image_id}", response_model=ImageMetadata)
def get_image(image_id: str) -> ImageMetadata:
    """Retrieve metadata and tile readiness for a specific image."""
    image = tile_manager.get_image(image_id)
    if image is None:
        raise HTTPException(status_code=404, detail=f"Image '{image_id}' not found")
    return image


@app.post("/api/images/{image_id}/tile", response_model=TileJobResponse)
def trigger_tiling(
    image_id: str,
    force: bool = Query(default=False, description="Rebuild existing tiles if true"),
) -> TileJobResponse:
    """Trigger asynchronous Deep Zoom tile pyramid generation for an image."""
    try:
        state = tile_manager.start_tiling_background(image_id, force=force)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    msg = (
        "Tiles are already ready."
        if state.status == "ready"
        else "Deep Zoom tile pyramid generation started."
    )
    return TileJobResponse(
        image_id=image_id,
        status=state.status,
        progress=round(state.progress, 1),
        message=msg,
        error=state.error,
    )


@app.get("/api/images/{image_id}/tile/status", response_model=TileJobResponse)
def tiling_status(image_id: str) -> TileJobResponse:
    """Poll the current status and progress of a tile generation job."""
    state = tile_manager.get_job_state(image_id)
    return TileJobResponse(
        image_id=image_id,
        status=state.status,
        progress=round(state.progress, 1),
        message=f"Tile job is {state.status}",
        error=state.error,
    )


@app.get("/api/images/{image_id}/astro", response_model=ImageAstroGuide)
def get_image_astro(image_id: str) -> ImageAstroGuide:
    """Return WCS calibration, brightest stars, nebula zones, and educational guide for an image."""
    guide = get_astro_guide(image_id)
    if guide is None:
        raise HTTPException(
            status_code=404,
            detail=f"No astronomical WCS/educational guide available for '{image_id}'",
        )
    return guide


@app.get("/api/astro/lookup", response_model=AstroLookupResponse)
def astro_lookup(
    ra: float = Query(..., ge=0.0, le=360.0, description="Right Ascension (J2000 degrees)"),
    dec: float = Query(..., ge=-90.0, le=90.0, description="Declination (J2000 degrees)"),
    radius_arcsec: float = Query(
        default=25.0, ge=2.0, le=180.0, description="Search radius in arcseconds"
    ),
) -> AstroLookupResponse:
    """Query CDS SIMBAD and VizieR (Gaia DR3) for astronomical objects near a sky coordinate."""
    return lookup_sky_objects(ra=ra, dec=dec, radius_arcsec=radius_arcsec)


@app.get("/tiles/{tile_path:path}")
def serve_tile(tile_path: str) -> FileResponse:
    """Serve Deep Zoom (.dzi), tile images, and thumbnails with immutable cache headers."""
    resolved_root = settings.tiles_dir.resolve()
    full_path = (resolved_root / tile_path).resolve()

    # Prevent path traversal outside tiles_dir
    if not str(full_path).startswith(str(resolved_root)):
        raise HTTPException(status_code=403, detail="Invalid tile path")
    if not full_path.is_file():
        raise HTTPException(status_code=404, detail="Tile not found")

    cache_control = (
        "public, max-age=31536000, immutable"
        if full_path.suffix.lower() in {".jpg", ".jpeg", ".webp", ".png"}
        else "public, max-age=300"
    )
    return FileResponse(full_path, headers={"Cache-Control": cache_control})


# Serve built React SPA in production (e.g., Docker / GCP Cloud Run)
_dist = settings.frontend_dist_dir
if _dist.is_dir() and (_dist / "index.html").is_file():
    assets_dir = _dist / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str) -> FileResponse:
        candidate = (_dist / full_path).resolve()
        if (
            full_path
            and str(candidate).startswith(str(_dist.resolve()))
            and candidate.is_file()
        ):
            return FileResponse(candidate)
        return FileResponse(_dist / "index.html")
