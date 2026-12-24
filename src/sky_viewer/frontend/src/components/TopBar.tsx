import {
  Compass,
  Crosshair,
  FolderOpen,
  Globe,
  Hand,
  MapPin,
  Maximize2,
  RotateCcw,
  RotateCw,
  Ruler,
  Search,
  SlidersHorizontal,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { UI_TEXT, type Language } from '../i18n/translations';
import type { ImageMetadata, ToolMode } from '../types';

interface TopBarProps {
  lang: Language;
  activeImage: ImageMetadata | null;
  hasAstroGuide: boolean;
  toolMode: ToolMode;
  showReticle: boolean;
  showExplore: boolean;
  showMilkyWay: boolean;
  showCatalog: boolean;
  showAdjustments: boolean;
  showPins: boolean;
  pinCount: number;
  onLanguageChange: (lang: Language) => void;
  onToolModeChange: (mode: ToolMode) => void;
  onToggleReticle: () => void;
  onToggleExplore: () => void;
  onToggleMilkyWay: () => void;
  onToggleCatalog: () => void;
  onToggleAdjustments: () => void;
  onTogglePins: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onRotate: () => void;
  onFullscreen: () => void;
}

export function TopBar({
  lang,
  activeImage,
  hasAstroGuide,
  toolMode,
  showReticle,
  showExplore,
  showMilkyWay,
  showCatalog,
  showAdjustments,
  showPins,
  pinCount,
  onLanguageChange,
  onToolModeChange,
  onToggleReticle,
  onToggleExplore,
  onToggleMilkyWay,
  onToggleCatalog,
  onToggleAdjustments,
  onTogglePins,
  onZoomIn,
  onZoomOut,
  onResetView,
  onRotate,
  onFullscreen,
}: TopBarProps) {
  const t = UI_TEXT[lang];

  return (
    <header className="top-bar glass-panel">
      <div className="top-bar-group">
        <div className="brand">
          <div className="brand-icon">
            <Sparkles size={16} />
          </div>
          <div className="brand-text">
            <span className="brand-title">Sky Viewer</span>
            <span className="brand-subtitle">{t.appSubtitle}</span>
          </div>
        </div>

        <button
          className={`btn catalog-trigger-btn ${showCatalog ? 'btn-active' : ''}`}
          onClick={onToggleCatalog}
          title={t.catalogTitle}
        >
          <FolderOpen size={14} />
          <span className="catalog-trigger-name">
            {activeImage ? activeImage.name : t.selectImage}
          </span>
          {activeImage && (
            <span className="badge badge-cyan catalog-trigger-badge">
              {activeImage.gigapixels.toFixed(2)} GP
            </span>
          )}
        </button>

        {hasAstroGuide && (
          <>
            <button
              className={`btn ${showExplore ? 'btn-active' : ''}`}
              onClick={onToggleExplore}
              title={t.exploreTitle}
            >
              <Compass size={14} />
              <span>{t.exploreLearn}</span>
            </button>
            <button
              className={`btn ${showMilkyWay ? 'btn-active' : ''}`}
              onClick={onToggleMilkyWay}
              title={t.milkyWayTitle}
            >
              <Globe size={14} />
              <span>{t.milkyWay}</span>
            </button>
          </>
        )}
      </div>

      <div className="top-bar-group">
        <button
          className={`btn btn-icon ${toolMode === 'pan' ? 'btn-active' : ''}`}
          onClick={() => onToolModeChange('pan')}
          title={t.panTitle}
        >
          <Hand size={15} />
        </button>
        {hasAstroGuide && (
          <button
            className={`btn ${toolMode === 'identify' ? 'btn-active' : ''}`}
            onClick={() => onToolModeChange('identify')}
            title={t.identifyTitle}
          >
            <Search size={14} />
            <span>{t.identify}</span>
          </button>
        )}
        <button
          className={`btn btn-icon ${toolMode === 'measure' ? 'btn-active' : ''}`}
          onClick={() => onToolModeChange('measure')}
          title={t.measureTitle}
        >
          <Ruler size={15} />
        </button>
        <button
          className={`btn btn-icon ${toolMode === 'pin' ? 'btn-active' : ''}`}
          onClick={() => onToolModeChange('pin')}
          title={t.pinTitle}
        >
          <MapPin size={15} />
        </button>
        <button
          className={`btn btn-icon ${showReticle ? 'btn-active' : ''}`}
          onClick={onToggleReticle}
          title={t.reticleTitle}
        >
          <Crosshair size={15} />
        </button>

        <div className="divider-v" />

        <button className="btn btn-icon" onClick={onZoomIn} title={t.zoomIn}>
          <ZoomIn size={15} />
        </button>
        <button className="btn btn-icon" onClick={onZoomOut} title={t.zoomOut}>
          <ZoomOut size={15} />
        </button>
        <button className="btn btn-icon" onClick={onRotate} title={t.rotate90}>
          <RotateCw size={15} />
        </button>
        <button className="btn btn-icon" onClick={onResetView} title={t.resetView}>
          <RotateCcw size={15} />
        </button>
        <button className="btn btn-icon" onClick={onFullscreen} title={t.fullscreen}>
          <Maximize2 size={15} />
        </button>

        <div className="divider-v" />

        <button
          className={`btn ${showAdjustments ? 'btn-active' : ''}`}
          onClick={onToggleAdjustments}
          title={t.adjustmentsTitle}
        >
          <SlidersHorizontal size={14} />
          <span>{t.stretch}</span>
        </button>
        <button
          className={`btn ${showPins ? 'btn-active' : ''}`}
          onClick={onTogglePins}
          title={t.pinsTitle}
        >
          <MapPin size={14} />
          <span>{t.pins}</span>
          {pinCount > 0 && <span className="badge badge-cyan">{pinCount}</span>}
        </button>

        <div className="divider-v" />

        <div className="lang-switch" role="group" aria-label="Language">
          <button
            className={`lang-btn ${lang === 'es' ? 'lang-btn-active' : ''}`}
            onClick={() => onLanguageChange('es')}
          >
            ES
          </button>
          <button
            className={`lang-btn ${lang === 'en' ? 'lang-btn-active' : ''}`}
            onClick={() => onLanguageChange('en')}
          >
            EN
          </button>
        </div>
      </div>
    </header>
  );
}
