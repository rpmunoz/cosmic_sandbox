"""High-performance gigapixel image inspection and Deep Zoom tiling using libvips."""

from __future__ import annotations

import json
import math
import re
import shutil
import threading
import time
import urllib.request
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Callable

from .config import settings
from .models import ImageMetadata, TileStatus


def _import_pyvips():
    import pyvips  # lazy import so cloud deployments serving GCS tiles start instantly

    return pyvips

SUPPORTED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".tif", ".tiff", ".webp"}


@dataclass
class JobState:
    status: TileStatus = "not_tiled"
    progress: float = 0.0
    error: str | None = None
    started_at: float | None = None
    finished_at: float | None = None


class TileManager:
    """Manages discovery, metadata reading, and DZI pyramid generation for large images."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._jobs: dict[str, JobState] = {}
        self._header_cache: dict[str, tuple[float, int, int, int]] = {}
        self._remote_catalog_cache: tuple[float, list[dict]] | None = None

    @staticmethod
    def slugify(filename: str) -> str:
        stem = Path(filename).stem
        slug = re.sub(r"[^a-zA-Z0-9_-]+", "_", stem).strip("_").lower()
        return slug or "image"

    @staticmethod
    def pretty_name(filename: str) -> str:
        stem = Path(filename).stem
        cleaned = re.sub(r"[_-]+", " ", stem).strip()
        return cleaned.title()

    def _tile_dir(self, image_id: str) -> Path:
        return settings.tiles_dir / image_id

    def _dzi_path(self, image_id: str) -> Path:
        return self._tile_dir(image_id) / "image.dzi"

    def _manifest_path(self, image_id: str) -> Path:
        return self._tile_dir(image_id) / "manifest.json"

    def _thumbnail_path(self, image_id: str) -> Path:
        return self._tile_dir(image_id) / "thumbnail.jpg"

    def _read_image_header(self, path: Path) -> tuple[int, int, int]:
        """Read image dimensions and bands without decoding pixels (~1 ms via libvips)."""
        stat = path.stat()
        key = str(path)
        cached = self._header_cache.get(key)
        if cached and cached[0] == stat.st_mtime:
            return cached[1], cached[2], cached[3]

        pyvips = _import_pyvips()
        img = pyvips.Image.new_from_file(str(path), access="sequential")
        dims = (img.width, img.height, img.bands)
        self._header_cache[key] = (stat.st_mtime, *dims)
        return dims

    def _find_source_file(self, image_id: str) -> Path | None:
        if not settings.data_dir.exists():
            return None
        for entry in sorted(settings.data_dir.iterdir()):
            if entry.is_file() and entry.suffix.lower() in SUPPORTED_EXTENSIONS:
                if self.slugify(entry.name) == image_id:
                    return entry
        return None

    def _read_manifest(self, image_id: str) -> dict | None:
        manifest_path = self._manifest_path(image_id)
        if manifest_path.exists():
            try:
                return json.loads(manifest_path.read_text(encoding="utf-8"))
            except Exception:
                return None
        return None

    def _build_urls(self, image_id: str, is_ready: bool, has_thumb: bool) -> tuple[str | None, str | None]:
        if settings.tiles_base_url:
            base = settings.tiles_base_url.rstrip("/")
            dzi = f"{base}/{image_id}/image.dzi" if is_ready else None
            thumb = f"{base}/{image_id}/thumbnail.jpg" if has_thumb else None
            return dzi, thumb

        dzi = f"/tiles/{image_id}/image.dzi" if is_ready else None
        thumb = f"/tiles/{image_id}/thumbnail.jpg" if has_thumb else None
        return dzi, thumb

    def _fetch_remote_catalog(self) -> list[dict]:
        """Fetch catalog.json from SKY_VIEWER_TILES_BASE_URL (e.g., GCS) with a 60s cache."""
        if not settings.tiles_base_url:
            return []
        now = time.time()
        if self._remote_catalog_cache and (now - self._remote_catalog_cache[0]) < 60.0:
            return self._remote_catalog_cache[1]

        url = f"{settings.tiles_base_url.rstrip('/')}/catalog.json"
        try:
            with urllib.request.urlopen(url, timeout=5) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                items = data.get("images", []) if isinstance(data, dict) else []
                self._remote_catalog_cache = (now, items)
                return items
        except Exception:
            return self._remote_catalog_cache[1] if self._remote_catalog_cache else []

    def write_catalog_index(self) -> Path:
        """Write data/tiles/catalog.json summarizing all locally tiled manifests for cloud serving."""
        settings.tiles_dir.mkdir(parents=True, exist_ok=True)
        manifests: list[dict] = []
        for tile_subdir in sorted(settings.tiles_dir.iterdir()):
            if not tile_subdir.is_dir():
                continue
            manifest = self._read_manifest(tile_subdir.name)
            if manifest and self._dzi_path(tile_subdir.name).exists():
                manifest["has_thumbnail"] = self._thumbnail_path(tile_subdir.name).exists()
                manifests.append(manifest)
        catalog_path = settings.tiles_dir / "catalog.json"
        catalog_path.write_text(
            json.dumps(
                {
                    "updated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                    "images": manifests,
                },
                indent=2,
            ),
            encoding="utf-8",
        )
        return catalog_path

    def _record_from_manifest(self, manifest: dict, has_thumb: bool) -> ImageMetadata:
        image_id = str(manifest["id"])
        width = int(manifest.get("width", 0))
        height = int(manifest.get("height", 0))
        total_px = width * height
        dzi_url, thumb_url = self._build_urls(image_id, True, has_thumb)
        return ImageMetadata(
            id=image_id,
            name=manifest.get("name", self.pretty_name(image_id)),
            filename=manifest.get("filename", f"{image_id}.jpg"),
            file_size_bytes=int(manifest.get("file_size_bytes", 0)),
            width=width,
            height=height,
            bands=int(manifest.get("bands", 3)),
            megapixels=round(total_px / 1e6, 2),
            gigapixels=round(total_px / 1e9, 3),
            tile_status="ready",
            tile_progress=100.0,
            dzi_url=dzi_url,
            thumbnail_url=thumb_url,
            tile_size=manifest.get("tile_size", settings.tile_size),
            max_level=manifest.get("max_level"),
        )

    def list_images(self) -> list[ImageMetadata]:
        """Discover images from data_dir, local tiles_dir, or remote GCS catalog.json."""
        records: list[ImageMetadata] = []
        seen_ids: set[str] = set()

        if settings.data_dir.exists():
            for entry in sorted(settings.data_dir.iterdir()):
                if not entry.is_file() or entry.suffix.lower() not in SUPPORTED_EXTENSIONS:
                    continue
                image_id = self.slugify(entry.name)
                seen_ids.add(image_id)
                records.append(self._build_record_from_source(image_id, entry))

        # Surface pre-tiled images from local tiles_dir
        if settings.tiles_dir.exists():
            for tile_subdir in sorted(settings.tiles_dir.iterdir()):
                if not tile_subdir.is_dir():
                    continue
                image_id = tile_subdir.name
                if image_id in seen_ids:
                    continue
                manifest = self._read_manifest(image_id)
                if manifest and self._dzi_path(image_id).exists():
                    seen_ids.add(image_id)
                    records.append(
                        self._record_from_manifest(
                            manifest, self._thumbnail_path(image_id).exists()
                        )
                    )

        # Surface pre-tiled images from remote GCS/CDN catalog.json when SKY_VIEWER_TILES_BASE_URL is set
        if settings.tiles_base_url:
            for manifest in self._fetch_remote_catalog():
                image_id = str(manifest.get("id", ""))
                if not image_id or image_id in seen_ids:
                    continue
                seen_ids.add(image_id)
                records.append(
                    self._record_from_manifest(
                        manifest, bool(manifest.get("has_thumbnail", True))
                    )
                )

        return records

    def _build_record_from_source(self, image_id: str, path: Path) -> ImageMetadata:
        width, height, bands = self._read_image_header(path)
        file_size = path.stat().st_size
        total_px = width * height
        max_level = math.ceil(math.log2(max(width, height))) if max(width, height) > 0 else 0

        with self._lock:
            job = self._jobs.get(image_id)

        dzi_exists = self._dzi_path(image_id).exists()
        thumb_exists = self._thumbnail_path(image_id).exists()
        manifest = self._read_manifest(image_id)

        if job and job.status == "processing":
            status: TileStatus = "processing"
            progress = job.progress
            error = None
        elif dzi_exists:
            status = "ready"
            progress = 100.0
            error = None
        elif job and job.status == "error":
            status = "error"
            progress = job.progress
            error = job.error
        else:
            status = "not_tiled"
            progress = 0.0
            error = None

        dzi_url, thumb_url = self._build_urls(image_id, status == "ready", thumb_exists)

        return ImageMetadata(
            id=image_id,
            name=self.pretty_name(path.name),
            filename=path.name,
            file_size_bytes=file_size,
            width=width,
            height=height,
            bands=bands,
            megapixels=round(total_px / 1e6, 2),
            gigapixels=round(total_px / 1e9, 3),
            tile_status=status,
            tile_progress=round(progress, 1),
            tile_error=error,
            dzi_url=dzi_url,
            thumbnail_url=thumb_url,
            tile_size=(manifest or {}).get("tile_size", settings.tile_size),
            max_level=(manifest or {}).get("max_level", max_level),
        )

    def get_image(self, image_id: str) -> ImageMetadata | None:
        for img in self.list_images():
            if img.id == image_id:
                return img
        return None

    def get_job_state(self, image_id: str) -> JobState:
        with self._lock:
            job = self._jobs.get(image_id)
            if job:
                return JobState(
                    status=job.status,
                    progress=job.progress,
                    error=job.error,
                    started_at=job.started_at,
                    finished_at=job.finished_at,
                )
        if self._dzi_path(image_id).exists():
            return JobState(status="ready", progress=100.0)
        return JobState(status="not_tiled", progress=0.0)

    def start_tiling_background(self, image_id: str, force: bool = False) -> JobState:
        """Start DZI tile generation in a background daemon thread."""
        source = self._find_source_file(image_id)
        if source is None:
            raise FileNotFoundError(f"Source image '{image_id}' not found in {settings.data_dir}")

        with self._lock:
            existing = self._jobs.get(image_id)
            if existing and existing.status == "processing":
                return existing
            if not force and self._dzi_path(image_id).exists():
                state = JobState(status="ready", progress=100.0)
                self._jobs[image_id] = state
                return state
            state = JobState(status="processing", progress=1.0, started_at=time.time())
            self._jobs[image_id] = state

        thread = threading.Thread(
            target=self._run_tiling,
            args=(image_id, source, force),
            daemon=True,
            name=f"tiler-{image_id}",
        )
        thread.start()
        return state

    def generate_tiles_sync(
        self,
        image_id: str,
        force: bool = False,
        on_progress: Callable[[float], None] | None = None,
    ) -> Path:
        """Synchronously generate a Deep Zoom pyramid and thumbnail for an image."""
        source = self._find_source_file(image_id)
        if source is None:
            raise FileNotFoundError(f"Source image '{image_id}' not found in {settings.data_dir}")

        if not force and self._dzi_path(image_id).exists():
            return self._dzi_path(image_id)

        self._run_tiling(image_id, source, force=force, on_progress=on_progress)
        state = self.get_job_state(image_id)
        if state.status == "error":
            raise RuntimeError(state.error or "Tile generation failed")
        return self._dzi_path(image_id)

    def _run_tiling(
        self,
        image_id: str,
        source: Path,
        force: bool = False,
        on_progress: Callable[[float], None] | None = None,
    ) -> None:
        target_dir = self._tile_dir(image_id)
        staging_dir = settings.tiles_dir / f".{image_id}.tmp"

        try:
            settings.tiles_dir.mkdir(parents=True, exist_ok=True)
            if staging_dir.exists():
                shutil.rmtree(staging_dir)
            staging_dir.mkdir(parents=True, exist_ok=True)

            pyvips = _import_pyvips()

            # 1. Generate fast preview thumbnail first
            thumb = pyvips.Image.thumbnail(str(source), settings.thumbnail_width)
            thumb.jpegsave(str(staging_dir / "thumbnail.jpg"), Q=82)

            # 2. Stream source image and generate Deep Zoom pyramid
            img = pyvips.Image.new_from_file(str(source), access="sequential")
            width, height, bands = img.width, img.height, img.bands
            max_level = math.ceil(math.log2(max(width, height)))

            img.set_progress(True)

            def _eval_cb(_image: Any, progress_obj: Any) -> None:
                pct = float(min(99.0, max(1.0, progress_obj.percent)))
                with self._lock:
                    job = self._jobs.get(image_id)
                    if job:
                        job.progress = pct
                if on_progress:
                    on_progress(pct)

            img.signal_connect("eval", _eval_cb)

            suffix = f".{settings.tile_format}[Q={settings.tile_quality}]"
            img.dzsave(
                str(staging_dir / "image"),
                tile_size=settings.tile_size,
                overlap=settings.tile_overlap,
                suffix=suffix,
                depth="onepixel",
            )

            # 3. Write manifest metadata (for cloud deployments without raw source files)
            manifest = {
                "id": image_id,
                "name": self.pretty_name(source.name),
                "filename": source.name,
                "file_size_bytes": source.stat().st_size,
                "width": width,
                "height": height,
                "bands": bands,
                "tile_size": settings.tile_size,
                "tile_overlap": settings.tile_overlap,
                "tile_format": settings.tile_format,
                "max_level": max_level,
                "generated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            }
            (staging_dir / "manifest.json").write_text(
                json.dumps(manifest, indent=2), encoding="utf-8"
            )

            # 4. Atomic swap into final tile directory
            if target_dir.exists():
                shutil.rmtree(target_dir)
            staging_dir.rename(target_dir)
            self.write_catalog_index()

            with self._lock:
                self._jobs[image_id] = JobState(
                    status="ready",
                    progress=100.0,
                    finished_at=time.time(),
                )
            if on_progress:
                on_progress(100.0)

        except Exception as exc:
            if staging_dir.exists():
                shutil.rmtree(staging_dir, ignore_errors=True)
            with self._lock:
                self._jobs[image_id] = JobState(
                    status="error",
                    progress=0.0,
                    error=str(exc),
                    finished_at=time.time(),
                )


tile_manager = TileManager()
