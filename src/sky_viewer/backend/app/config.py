"""Configuration for the Sky Viewer backend."""

from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


def _default_repo_root() -> Path:
    # Local repo: src/sky_viewer/backend/app/config.py -> repo root is 4 parents up.
    # Inside Docker (/app/app/config.py), fall back to /app.
    parents = Path(__file__).resolve().parents
    return parents[4] if len(parents) > 4 else parents[1]


def _default_frontend_dist() -> Path:
    parents = Path(__file__).resolve().parents
    if len(parents) > 2:
        return parents[2] / "frontend" / "dist"
    return parents[1] / "frontend_dist"


class Settings(BaseSettings):
    """Application settings loaded from environment variables or defaults."""

    model_config = SettingsConfigDict(
        env_prefix="SKY_VIEWER_",
        env_file=".env",
        extra="ignore",
    )

    app_name: str = "Cosmic Sandbox — Sky Viewer"
    data_dir: Path = _default_repo_root() / "data" / "color_composite"
    tiles_dir: Path = _default_repo_root() / "data" / "tiles"
    frontend_dist_dir: Path = _default_frontend_dist()

    # Optional external base URL for tiles (e.g., Google Cloud Storage / Cloud CDN)
    # Example: https://storage.googleapis.com/my-cosmic-bucket/tiles
    tiles_base_url: str | None = None

    # Deep Zoom tiling defaults (512px reduces tile count 4x vs 256px for gigapixel images)
    tile_size: int = 512
    tile_overlap: int = 1
    tile_quality: int = 85
    tile_format: str = "jpg"
    thumbnail_width: int = 480

    # CORS origins for local development
    cors_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ]


settings = Settings()
