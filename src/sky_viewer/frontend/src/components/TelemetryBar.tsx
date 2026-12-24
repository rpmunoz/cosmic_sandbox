import { UI_TEXT, type Language } from '../i18n/translations';
import type { ImageMetadata, ViewportTelemetry, WcsCalibration } from '../types';
import { formatDecDms, formatRaHms, pixelToSky } from '../utils/wcs';

interface TelemetryBarProps {
  lang: Language;
  image: ImageMetadata | null;
  wcs: WcsCalibration | null;
  telemetry: ViewportTelemetry;
}

function computeScaleBar(imageZoom: number): { widthPx: number; label: string } {
  if (!Number.isFinite(imageZoom) || imageZoom <= 0) {
    return { widthPx: 80, label: '—' };
  }
  const targetScreenPx = 110;
  const rawImagePx = targetScreenPx / imageZoom;
  const niceSteps = [
    1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000,
  ];
  let chosen = niceSteps[0];
  for (const step of niceSteps) {
    if (step <= rawImagePx * 1.25) {
      chosen = step;
    }
  }
  const widthPx = Math.max(32, Math.min(180, Math.round(chosen * imageZoom)));
  const label = chosen >= 1000 ? `${(chosen / 1000).toFixed(chosen % 1000 === 0 ? 0 : 1)}k px` : `${chosen} px`;
  return { widthPx, label };
}

export function TelemetryBar({ lang, image, wcs, telemetry }: TelemetryBarProps) {
  const t = UI_TEXT[lang];
  const scale = computeScaleBar(telemetry.imageZoom);
  const zoomPercent = telemetry.imageZoom > 0 ? telemetry.imageZoom * 100 : 0;

  const skyCoords =
    wcs && telemetry.cursorX !== null && telemetry.cursorY !== null
      ? pixelToSky(telemetry.cursorX, telemetry.cursorY, wcs)
      : wcs
        ? pixelToSky(telemetry.centerX, telemetry.centerY, wcs)
        : null;

  return (
    <footer className="telemetry-bar glass-panel">
      <div className="telemetry-group">
        {skyCoords && (
          <div className="telemetry-item">
            <span className="telemetry-key">J2000</span>
            <span className="telemetry-val" style={{ color: '#38bdf8' }}>
              {formatRaHms(skyCoords.ra)} · {formatDecDms(skyCoords.dec)}
            </span>
          </div>
        )}

        <div className="telemetry-item">
          <span className="telemetry-key">{t.cursorPixel}</span>
          <span className="telemetry-val">
            {telemetry.cursorX !== null && telemetry.cursorY !== null
              ? `X ${Math.round(telemetry.cursorX).toLocaleString()} · Y ${Math.round(telemetry.cursorY).toLocaleString()}`
              : '—'}
          </span>
        </div>

        <div className="telemetry-item">
          <span className="telemetry-key">{t.scale}</span>
          <span className="telemetry-val">
            {zoomPercent >= 10 ? `${zoomPercent.toFixed(1)}%` : `${zoomPercent.toFixed(2)}%`}
          </span>
        </div>

        <div className="telemetry-item">
          <span className="telemetry-key">{t.fov}</span>
          <span className="telemetry-val">
            {Math.round(telemetry.fovWidthPx).toLocaleString()} × {Math.round(telemetry.fovHeightPx).toLocaleString()} px
          </span>
        </div>
      </div>

      <div className="telemetry-group">
        {image && (
          <div className="telemetry-item">
            <span className="telemetry-key">{t.mosaic}</span>
            <span className="telemetry-val">
              {image.width.toLocaleString()} × {image.height.toLocaleString()} px
            </span>
          </div>
        )}

        <div className="scale-bar-wrap">
          <div className="scale-bar-line" style={{ width: `${scale.widthPx}px` }} />
          <span className="telemetry-val">{scale.label}</span>
        </div>
      </div>
    </footer>
  );
}
