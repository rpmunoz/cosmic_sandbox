import { useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  ExternalLink,
  Globe,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  GUIDED_TOUR,
  UI_TEXT,
  type Language,
  type TourStopLocalized,
} from '../i18n/translations';
import type { BrightStar, ImageAstroGuide } from '../types';

interface ExplorePanelProps {
  lang: Language;
  guide: ImageAstroGuide;
  showBrightStars: boolean;
  showNebulaZones: boolean;
  tourIndex: number | null;
  onToggleBrightStars: (checked: boolean) => void;
  onToggleNebulaZones: (checked: boolean) => void;
  onStartTour: () => void;
  onExitTour: () => void;
  onTourStep: (nextIndex: number) => void;
  onSelectStar: (star: BrightStar) => void;
  onSelectTourStop: (stop: TourStopLocalized, index: number) => void;
  onActivateIdentify: () => void;
  onOpenMilkyWay: () => void;
  onClose: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  overview: '#38bdf8',
  gas: '#38bdf8',
  dust: '#f97316',
  stars: '#93c5fd',
  cluster: '#c084fc',
};

export function ExplorePanel({
  lang,
  guide,
  showBrightStars,
  showNebulaZones,
  tourIndex,
  onToggleBrightStars,
  onToggleNebulaZones,
  onStartTour,
  onExitTour,
  onTourStep,
  onSelectStar,
  onSelectTourStop,
  onActivateIdentify,
  onOpenMilkyWay,
  onClose,
}: ExplorePanelProps) {
  const [collapsed, setCollapsed] = useState(false);
  const t = UI_TEXT[lang];
  const tourStops = GUIDED_TOUR[lang];
  const totalStops = tourStops.length;
  const activeStop = tourIndex !== null ? tourStops[tourIndex] : null;

  return (
    <aside className={`side-panel side-panel-left glass-panel ${collapsed ? 'panel-collapsed' : ''}`}>
      <div className="panel-header">
        <div className="panel-title" style={{ minWidth: 0, flex: 1 }}>
          <Compass size={15} color="#38bdf8" style={{ flexShrink: 0 }} />
          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {collapsed && activeStop ? activeStop.title : t.exploreTitle}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {collapsed && tourIndex !== null && (
            <>
              <button
                className="btn btn-icon sheet-action-btn"
                onClick={() => onTourStep((tourIndex - 1 + totalStops) % totalStops)}
                title={lang === 'es' ? 'Parada anterior' : 'Previous Stop'}
              >
                <ChevronLeft size={20} strokeWidth={2.3} />
              </button>
              <button
                className="btn btn-icon sheet-action-btn"
                onClick={() => onTourStep((tourIndex + 1) % totalStops)}
                title={lang === 'es' ? 'Siguiente parada' : 'Next Stop'}
              >
                <ChevronRight size={20} strokeWidth={2.3} />
              </button>
            </>
          )}
          <button
            className="btn btn-icon mobile-collapse-btn sheet-action-btn"
            onClick={() => setCollapsed((v) => !v)}
            title={collapsed ? 'Expand' : 'Minimize'}
          >
            {collapsed ? <ChevronUp size={20} strokeWidth={2.3} /> : <ChevronDown size={20} strokeWidth={2.3} />}
          </button>
          <button className="btn btn-icon sheet-action-btn" onClick={onClose} title="Close">
            <X size={19} strokeWidth={2.3} />
          </button>
        </div>
      </div>

      {!collapsed && <div className="panel-body">
        {/* Guided Astronomy Tour (Large scale -> Deep core) */}
        <div className="edu-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
            <div className="edu-section-title">{t.guidedTourTitle}</div>
            {tourIndex === null ? (
              <button className="btn btn-primary" style={{ height: 26, fontSize: 11 }} onClick={onStartTour}>
                {t.startTour}
              </button>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  className="btn btn-icon sheet-action-btn"
                  onClick={() => onTourStep((tourIndex - 1 + totalStops) % totalStops)}
                  title={lang === 'es' ? 'Parada anterior' : 'Previous Stop'}
                >
                  <ChevronLeft size={20} strokeWidth={2.3} />
                </button>
                <span className="mono" style={{ fontSize: 12, color: '#cbd5e1', minWidth: 26, textAlign: 'center' }}>
                  {tourIndex + 1}/{totalStops}
                </span>
                <button
                  className="btn btn-icon sheet-action-btn"
                  onClick={() => onTourStep((tourIndex + 1) % totalStops)}
                  title={lang === 'es' ? 'Siguiente parada' : 'Next Stop'}
                >
                  <ChevronRight size={20} strokeWidth={2.3} />
                </button>
              </div>
            )}
          </div>

          {activeStop ? (
            <div
              className="edu-card"
              style={{ borderColor: CATEGORY_COLORS[activeStop.category] ?? '#38bdf8' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <strong style={{ fontSize: 13 }}>{activeStop.title}</strong>
                <span
                  className="badge"
                  style={{
                    color: CATEGORY_COLORS[activeStop.category] ?? '#38bdf8',
                    border: `1px solid ${CATEGORY_COLORS[activeStop.category] ?? '#38bdf8'}`,
                  }}
                >
                  {t.categoryLabels[activeStop.category]}
                </span>
              </div>
              <div className="mono" style={{ fontSize: 10.5, color: '#94a3b8' }}>
                {activeStop.subtitle} · {activeStop.scaleLabel}
              </div>
              <p className="muted" style={{ fontSize: 12 }}>
                {activeStop.whatYouSee}
              </p>
              <p style={{ fontSize: 11.5, color: '#bae6fd', lineHeight: 1.45 }}>
                <strong>{t.whyColors}:</strong> {activeStop.whyTheseColors}
              </p>
              <p style={{ fontSize: 11.5, color: '#fde68a', lineHeight: 1.45 }}>
                <strong>{t.funFact}</strong> {activeStop.funFact}
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                <button className="btn" style={{ height: 26, fontSize: 11 }} onClick={onExitTour}>
                  {t.exitTour}
                </button>
                <button
                  className="btn btn-primary"
                  style={{ height: 26, fontSize: 11 }}
                  onClick={() => onTourStep((tourIndex! + 1) % totalStops)}
                >
                  {lang === 'es' ? 'Siguiente parada' : 'Next Stop'} <ChevronRight size={13} />
                </button>
              </div>
            </div>
          ) : (
            <div className="chip-list">
              {tourStops.map((stop, idx) => (
                <button
                  key={stop.id}
                  className="zone-chip"
                  onClick={() => onSelectTourStop(stop, idx)}
                >
                  <span
                    className="dot"
                    style={{ background: CATEGORY_COLORS[stop.category] ?? '#38bdf8' }}
                  />
                  <span style={{ flex: 1 }}>{stop.title}</span>
                  <span className="mono" style={{ fontSize: 10, color: '#64748b' }}>
                    {stop.scaleLabel}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Subtle Overlay Checkboxes */}
        <div className="edu-section">
          <div className="edu-section-title">{t.overlaysTitle}</div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={showBrightStars}
              onChange={(e) => onToggleBrightStars(e.target.checked)}
            />
            <div className="checkbox-text">
              <span className="checkbox-title">
                <Star size={12} color="#93c5fd" /> {t.brightStarsToggle} ({guide.bright_stars.length})
              </span>
              <span className="checkbox-sub">{t.brightStarsSub}</span>
            </div>
          </label>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={showNebulaZones}
              onChange={(e) => onToggleNebulaZones(e.target.checked)}
            />
            <div className="checkbox-text">
              <span className="checkbox-title">
                <Sparkles size={12} color="#f97316" /> {t.nebulaZonesToggle}
              </span>
              <span className="checkbox-sub">{t.nebulaZonesSub}</span>
            </div>
          </label>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 2 }}>
            <button
              className="btn"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={onActivateIdentify}
            >
              <Search size={13} color="#38bdf8" />
              <span>{t.identifyBtn}</span>
            </button>
            <button
              className="btn"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={onOpenMilkyWay}
            >
              <Globe size={13} color="#38bdf8" />
              <span>{t.welcomeMilkyWayBtn}</span>
            </button>
          </div>
        </div>

        {/* Bright Stars quick jump */}
        {showBrightStars && (
          <div className="edu-section">
            <div className="edu-section-title">{t.brightStarsList}</div>
            <div className="chip-list">
              {guide.bright_stars.map((s) => (
                <button
                  key={s.id}
                  className="zone-chip"
                  onClick={() => onSelectStar(s)}
                >
                  <span className="dot" style={{ background: s.color_hex }} />
                  <span>{s.name}</span>
                  <span className="mono" style={{ fontSize: 10, color: '#64748b', marginLeft: 'auto' }}>
                    m={s.magnitude.toFixed(1)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Color & Wavelength Guide */}
        <div className="edu-section">
          <div className="edu-section-title">{t.wavelengthTitle}</div>
          {t.wavelengthBands.map((band) => (
            <div key={band.color} className="band-row">
              <span className="band-swatch" style={{ background: band.swatch }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <div style={{ fontSize: 12, fontWeight: 600 }}>
                  {band.color}{' '}
                  <span className="mono" style={{ fontSize: 10, color: '#94a3b8', fontWeight: 400 }}>
                    ({band.wavelength})
                  </span>
                </div>
                <div style={{ fontSize: 11.5, color: '#94a3b8', lineHeight: 1.4 }}>
                  {band.meaning}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Mission Credit */}
        <div className="edu-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
            <span className="badge badge-cyan">{guide.mission.release_id}</span>
            <a
              href={guide.mission.release_url}
              target="_blank"
              rel="noreferrer"
              className="edu-link"
            >
              NASA/IPAC <ExternalLink size={11} />
            </a>
          </div>
          <div className="mono" style={{ fontSize: 10.5, color: '#94a3b8' }}>
            {t.distanceLabel}: {t.missionDistance} · {t.spanLabel}: {t.missionSpan}
          </div>
          <p className="muted" style={{ fontSize: 11.5 }}>{t.missionSummary}</p>
        </div>
      </div>}
    </aside>
  );
}
