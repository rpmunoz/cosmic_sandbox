#!/usr/bin/env python3
"""CLI utility to pre-generate Deep Zoom (DZI) tile pyramids for images in data/color_composite.

Usage:
    python src/sky_viewer/backend/scripts/generate_tiles.py
    python src/sky_viewer/backend/scripts/generate_tiles.py --force
    python src/sky_viewer/backend/scripts/generate_tiles.py --image orion_final_render_8-bit_23nov26-tagged
"""

from __future__ import annotations

import argparse
import sys
import time
from pathlib import Path

# Add backend root to sys.path so `app` imports work when invoked directly
BACKEND_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_ROOT))

from app.tiler import tile_manager  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Generate Deep Zoom Image (DZI) tile pyramids using libvips."
    )
    parser.add_argument(
        "--image",
        type=str,
        default=None,
        help="Specific image ID to tile (default: all untiled images in data/color_composite).",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Regenerate tiles even if they already exist.",
    )
    args = parser.parse_args()

    images = tile_manager.list_images()
    if not images:
        print("No supported images found in data/color_composite.")
        return

    targets = [img for img in images if args.image is None or img.id == args.image]
    if not targets:
        print(f"Image ID '{args.image}' not found. Available IDs:")
        for img in images:
            print(f"  - {img.id}")
        sys.exit(1)

    for img in targets:
        if img.tile_status == "ready" and not args.force:
            print(f"[SKIP] {img.id} ({img.width}x{img.height}, {img.gigapixels} GP) — tiles already ready.")
            continue

        print(f"[START] Tiling {img.filename} ({img.width}x{img.height}, {img.gigapixels} GP)...")
        t0 = time.time()
        last_bucket = -1

        def report(pct: float) -> None:
            nonlocal last_bucket
            bucket = int(pct // 10) * 10
            if bucket > last_bucket:
                last_bucket = bucket
                elapsed = time.time() - t0
                print(f"  {bucket:3d}% ({elapsed:5.1f}s elapsed)", flush=True)

        dzi_path = tile_manager.generate_tiles_sync(img.id, force=args.force, on_progress=report)
        elapsed = time.time() - t0
        print(f"[DONE] {img.id} -> {dzi_path} in {elapsed:.1f}s")

    catalog_path = tile_manager.write_catalog_index()
    print(f"[CATALOG] Updated {catalog_path}")


if __name__ == "__main__":
    main()
