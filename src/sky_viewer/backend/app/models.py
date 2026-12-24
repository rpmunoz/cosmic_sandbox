"""Pydantic models for the Sky Viewer API."""

from typing import Literal
from pydantic import BaseModel, Field


TileStatus = Literal["ready", "processing", "not_tiled", "error"]


class ImageMetadata(BaseModel):
    """Metadata for a single astronomical image."""

    id: str = Field(..., description="URL-safe identifier derived from filename")
    name: str = Field(..., description="Human-readable display name")
    filename: str = Field(..., description="Original filename in data directory")
    file_size_bytes: int = Field(..., description="Raw file size in bytes")
    width: int = Field(..., description="Image width in pixels")
    height: int = Field(..., description="Image height in pixels")
    bands: int = Field(..., description="Number of color channels")
    megapixels: float = Field(..., description="Total megapixels")
    gigapixels: float = Field(..., description="Total gigapixels")
    tile_status: TileStatus = Field(..., description="Deep Zoom tile availability")
    tile_progress: float = Field(
        default=0.0, ge=0.0, le=100.0, description="Tile generation progress (0-100)"
    )
    tile_error: str | None = Field(default=None, description="Last tiling error if any")
    dzi_url: str | None = Field(
        default=None, description="URL to the Deep Zoom Image (.dzi) descriptor"
    )
    thumbnail_url: str | None = Field(
        default=None, description="URL to the preview thumbnail"
    )
    tile_size: int | None = Field(default=None, description="Tile size in pixels")
    max_level: int | None = Field(default=None, description="Maximum pyramid zoom level")


class ImageListResponse(BaseModel):
    """List of discovered astronomical images."""

    images: list[ImageMetadata]
    data_dir: str
    tiles_dir: str


class TileJobResponse(BaseModel):
    """Response returned when triggering or polling a tile generation job."""

    image_id: str
    status: TileStatus
    progress: float
    message: str
    error: str | None = None
