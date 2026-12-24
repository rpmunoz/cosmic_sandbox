import type {
  AstroLookupResponse,
  ImageAstroGuide,
  ImageListResponse,
  ImageMetadata,
  TileJobResponse,
} from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, init);
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`API ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export function fetchImages(): Promise<ImageListResponse> {
  return request<ImageListResponse>('/api/images');
}

export function fetchImage(imageId: string): Promise<ImageMetadata> {
  return request<ImageMetadata>(`/api/images/${encodeURIComponent(imageId)}`);
}

export async function fetchImageAstro(
  imageId: string,
): Promise<ImageAstroGuide | null> {
  const res = await fetch(
    `${API_BASE}/api/images/${encodeURIComponent(imageId)}/astro`,
  );
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${res.statusText}`);
  }
  return res.json() as Promise<ImageAstroGuide>;
}

export function lookupSkyObjects(
  ra: number,
  dec: number,
  radiusArcsec = 25,
): Promise<AstroLookupResponse> {
  const params = new URLSearchParams({
    ra: ra.toFixed(6),
    dec: dec.toFixed(6),
    radius_arcsec: String(radiusArcsec),
  });
  return request<AstroLookupResponse>(`/api/astro/lookup?${params.toString()}`);
}

export function triggerTileGeneration(
  imageId: string,
  force = false,
): Promise<TileJobResponse> {
  const query = force ? '?force=true' : '';
  return request<TileJobResponse>(
    `/api/images/${encodeURIComponent(imageId)}/tile${query}`,
    { method: 'POST' },
  );
}

export function fetchTileStatus(imageId: string): Promise<TileJobResponse> {
  return request<TileJobResponse>(
    `/api/images/${encodeURIComponent(imageId)}/tile/status`,
  );
}

export function resolveAssetUrl(url: string | null): string | null {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_BASE}${url}`;
}
