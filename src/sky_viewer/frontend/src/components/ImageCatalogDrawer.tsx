import {
  CheckCircle2,
  FolderOpen,
  Layers,
  Loader2,
  RefreshCw,
  X,
} from 'lucide-react';
import { resolveAssetUrl } from '../api/client';
import type { ImageMetadata } from '../types';

interface ImageCatalogDrawerProps {
  images: ImageMetadata[];
  activeImageId: string | null;
  loading: boolean;
  onSelect: (image: ImageMetadata) => void;
  onGenerateTiles: (imageId: string, force?: boolean) => void;
  onRefresh: () => void;
  onClose: () => void;
}

function formatBytes(bytes: number): string {
  if (!bytes) return '—';
  const units = ['B', 'KB', 'MB', 'GB'];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx += 1;
  }
  return `${val.toFixed(idx >= 2 ? 1 : 0)} ${units[idx]}`;
}

export function ImageCatalogDrawer({
  images,
  activeImageId,
  loading,
  onSelect,
  onGenerateTiles,
  onRefresh,
  onClose,
}: ImageCatalogDrawerProps) {
  return (
    <aside className="side-panel side-panel-left glass-panel">
      <div className="panel-header">
        <div className="panel-title">
          <FolderOpen size={15} color="#38bdf8" />
          <span>Image Catalog</span>
          <span className="badge badge-cyan">{images.length}</span>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            className="btn btn-icon"
            onClick={onRefresh}
            disabled={loading}
            title="Refresh Catalog"
          >
            <RefreshCw size={13} className={loading ? 'spin' : ''} />
          </button>
          <button className="btn btn-icon" onClick={onClose} title="Close">
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="panel-body">
        {images.length === 0 ? (
          <p className="muted">
            No astronomical images found in <span className="mono">data/color_composite</span>.
            Drop JPEG, PNG, or TIFF composites there and refresh.
          </p>
        ) : (
          images.map((img) => {
            const thumb = resolveAssetUrl(img.thumbnail_url);
            const isActive = img.id === activeImageId;
            return (
              <div
                key={img.id}
                className={`image-card ${isActive ? 'image-card-active' : ''}`}
                onClick={() => onSelect(img)}
              >
                {thumb ? (
                  <img className="image-thumb" src={thumb} alt={img.name} loading="lazy" />
                ) : (
                  <div className="image-thumb-placeholder">
                    <span>Preview available after tiling</span>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, wordBreak: 'break-word' }}>
                      {img.name}
                    </div>
                    <div className="mono" style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
                      {img.width.toLocaleString()} × {img.height.toLocaleString()} px ·{' '}
                      {img.gigapixels.toFixed(2)} GP · {formatBytes(img.file_size_bytes)}
                    </div>
                  </div>

                  {img.tile_status === 'ready' && (
                    <span className="badge badge-emerald">
                      <CheckCircle2 size={11} /> Ready
                    </span>
                  )}
                  {img.tile_status === 'processing' && (
                    <span className="badge badge-amber">
                      <Loader2 size={11} /> {Math.round(img.tile_progress)}%
                    </span>
                  )}
                  {img.tile_status === 'not_tiled' && (
                    <span className="badge badge-amber">Not Tiled</span>
                  )}
                  {img.tile_status === 'error' && (
                    <span className="badge badge-rose">Error</span>
                  )}
                </div>

                {img.tile_status === 'processing' && (
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${Math.max(4, img.tile_progress)}%` }}
                    />
                  </div>
                )}

                {img.tile_status !== 'ready' && img.tile_status !== 'processing' && (
                  <button
                    className="btn btn-primary"
                    onClick={(e) => {
                      e.stopPropagation();
                      onGenerateTiles(img.id);
                    }}
                  >
                    <Layers size={14} />
                    <span>Generate Deep Zoom Tiles</span>
                  </button>
                )}

                {img.tile_error && (
                  <p style={{ fontSize: 11, color: '#fb7185' }}>{img.tile_error}</p>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
