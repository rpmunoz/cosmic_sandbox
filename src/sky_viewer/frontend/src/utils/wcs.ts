import type { WcsCalibration } from '../types';

export function pixelToSky(
  x: number,
  y: number,
  wcs: WcsCalibration,
): { ra: number; dec: number } {
  const dx = x - wcs.crpix_x;
  const dy = y - wcs.crpix_y;
  const cosd = Math.cos((wcs.crval_dec * Math.PI) / 180);
  const ra = (wcs.crval_ra + (wcs.cd1_1 * dx + wcs.cd1_2 * dy) / cosd + 360) % 360;
  const dec = Math.max(-90, Math.min(90, wcs.crval_dec + wcs.cd2_1 * dx + wcs.cd2_2 * dy));
  return { ra, dec };
}

export function formatRaHms(raDeg: number): string {
  const norm = ((raDeg % 360) + 360) % 360;
  const totalSec = (norm / 15) * 3600;
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${s.toFixed(1).padStart(4, '0')}s`;
}

export function formatDecDms(decDeg: number): string {
  const sign = decDeg < 0 ? '-' : '+';
  const totalSec = Math.abs(decDeg) * 3600;
  const d = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${sign}${String(d).padStart(2, '0')}° ${String(m).padStart(2, '0')}' ${s.toFixed(1).padStart(4, '0')}"`;
}
