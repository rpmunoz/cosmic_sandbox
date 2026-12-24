import { useCallback, useEffect, useRef, useState } from 'react';
import { Compass, Layers, Loader2, Sparkles, X } from 'lucide-react';
import {
  fetchImageAstro,
  fetchImages,
  lookupSkyObjects,
  resolveAssetUrl,
  triggerTileGeneration,
} from './api/client';
import { AdjustmentsPanel } from './components/AdjustmentsPanel';
import {
  AstroInspectorPanel,
  type InspectorSelection,
} from './components/AstroInspectorPanel';
import { ExplorePanel } from './components/ExplorePanel';
import { ImageCatalogDrawer } from './components/ImageCatalogDrawer';
import { MilkyWayMap } from './components/MilkyWayMap';
import { PinsPanel } from './components/PinsPanel';
import { SkyCanvas, type SkyCanvasHandle } from './components/SkyCanvas';
import { TelemetryBar } from './components/TelemetryBar';
import { TopBar } from './components/TopBar';
import { WelcomeOverlay } from './components/WelcomeOverlay';
import {
  GUIDED_TOUR,
  UI_TEXT,
  type Language,
  type TourStopLocalized,
} from './i18n/translations';
import {
  DEFAULT_ADJUSTMENTS,
  type BrightStar,
  type ImageAdjustments,
  type ImageAstroGuide,
  type ImageMetadata,
  type Point2D,
  type SkyPin,
  type ToolMode,
  type ViewportTelemetry,
} from './types';
import { pixelToSky } from './utils/wcs';

const INITIAL_TELEMETRY: ViewportTelemetry = {
  cursorX: null,
  cursorY: null,
  centerX: 0,
  centerY: 0,
  zoom: 1,
  imageZoom: 0,
  fovWidthPx: 0,
  fovHeightPx: 0,
  rotation: 0,
};

function getInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem('sky_viewer_lang');
    if (saved === 'en' || saved === 'es') return saved;
  } catch {
    // ignore storage errors
  }
  return 'es';
}

export function App() {
  const canvasRef = useRef<SkyCanvasHandle | null>(null);

  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [images, setImages] = useState<ImageMetadata[]>([]);
  const [activeImageId, setActiveImageId] = useState<string | null>(null);
  const [astroGuide, setAstroGuide] = useState<ImageAstroGuide | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);

  // First-load experience: clean unobstructed image + welcome card only
  const [showWelcome, setShowWelcome] = useState<boolean>(true);
  const [interactionCount, setInteractionCount] = useState<number>(0);
  const [nudgeDismissed, setNudgeDismissed] = useState<boolean>(false);

  const [toolMode, setToolMode] = useState<ToolMode>('pan');
  const [showReticle, setShowReticle] = useState<boolean>(false);
  const [showExplore, setShowExplore] = useState<boolean>(false);
  const [showMilkyWay, setShowMilkyWay] = useState<boolean>(false);
  const [showCatalog, setShowCatalog] = useState<boolean>(false);
  const [showAdjustments, setShowAdjustments] = useState<boolean>(false);
  const [showPins, setShowPins] = useState<boolean>(false);

  const [showBrightStars, setShowBrightStars] = useState<boolean>(false);
  const [showNebulaZones, setShowNebulaZones] = useState<boolean>(false);
  const [tourIndex, setTourIndex] = useState<number | null>(null);
  const [inspector, setInspector] = useState<InspectorSelection | null>(null);
  const [lookupTarget, setLookupTarget] = useState<Point2D | null>(null);

  const [adjustments, setAdjustments] =
    useState<ImageAdjustments>(DEFAULT_ADJUSTMENTS);
  const [telemetry, setTelemetry] =
    useState<ViewportTelemetry>(INITIAL_TELEMETRY);
  const [pinsByImage, setPinsByImage] = useState<Record<string, SkyPin[]>>({});

  const t = UI_TEXT[lang];
  const tourStops = GUIDED_TOUR[lang];

  const handleLanguageChange = (next: Language) => {
    setLang(next);
    try {
      window.localStorage.setItem('sky_viewer_lang', next);
    } catch {
      // ignore
    }
  };

  const loadCatalog = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchImages();
      setImages(data.images);
      setApiError(null);
      setActiveImageId((current) => {
        if (current && data.images.some((i) => i.id === current)) {
          return current;
        }
        const firstReady = data.images.find((i) => i.tile_status === 'ready');
        return firstReady?.id ?? data.images[0]?.id ?? null;
      });
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to load catalog');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    if (!activeImageId) {
      setAstroGuide(null);
      return;
    }
    let cancelled = false;
    fetchImageAstro(activeImageId)
      .then((guide) => {
        if (!cancelled) {
          setAstroGuide(guide);
          setTourIndex(null);
          setInspector(null);
          setLookupTarget(null);
        }
      })
      .catch(() => {
        if (!cancelled) setAstroGuide(null);
      });
    return () => {
      cancelled = true;
    };
  }, [activeImageId]);

  const hasProcessing = images.some((i) => i.tile_status === 'processing');
  useEffect(() => {
    if (!hasProcessing) return;
    const timer = window.setInterval(() => {
      loadCatalog();
    }, 1500);
    return () => window.clearInterval(timer);
  }, [hasProcessing, loadCatalog]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setToolMode('pan');
      } else if (e.key === '+' || e.key === '=') {
        canvasRef.current?.zoomIn();
      } else if (e.key === '-') {
        canvasRef.current?.zoomOut();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeImage = images.find((i) => i.id === activeImageId) ?? null;
  const activePins = activeImage ? pinsByImage[activeImage.id] ?? [] : [];

  const handleGenerateTiles = async (imageId: string, force = false) => {
    try {
      await triggerTileGeneration(imageId, force);
      await loadCatalog();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to start tiling');
    }
  };

  const handleAddPin = (pt: Point2D) => {
    if (!activeImage) return;
    const existing = pinsByImage[activeImage.id] ?? [];
    const pin: SkyPin = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label: `${lang === 'es' ? 'Objeto' : 'Target'} #${existing.length + 1}`,
      x: pt.x,
      y: pt.y,
      createdAt: new Date().toISOString(),
    };
    setPinsByImage((prev) => ({
      ...prev,
      [activeImage.id]: [...(prev[activeImage.id] ?? []), pin],
    }));
  };

  const handleDeletePin = (pinId: string) => {
    if (!activeImage) return;
    setPinsByImage((prev) => ({
      ...prev,
      [activeImage.id]: (prev[activeImage.id] ?? []).filter((p) => p.id !== pinId),
    }));
  };

  const handleClearPins = () => {
    if (!activeImage) return;
    setPinsByImage((prev) => ({ ...prev, [activeImage.id]: [] }));
  };

  const closeRightPanels = () => {
    setShowAdjustments(false);
    setShowPins(false);
    setShowMilkyWay(false);
    setInspector(null);
  };

  const handleIdentifyPoint = async (pt: Point2D) => {
    if (!astroGuide) return;
    const { ra, dec } = pixelToSky(pt.x, pt.y, astroGuide.wcs);
    setShowWelcome(false);
    setLookupTarget(pt);
    closeRightPanels();
    setInspector({ kind: 'lookup', loading: true, error: null, data: null });
    try {
      const data = await lookupSkyObjects(ra, dec, 25);
      setInspector({ kind: 'lookup', loading: false, error: null, data });
    } catch (err) {
      setInspector({
        kind: 'lookup',
        loading: false,
        error: err instanceof Error ? err.message : 'Lookup failed',
        data: null,
      });
    }
  };

  const getViewportOffsets = (hasLeftPanel: boolean): [number, number] => {
    const isMobile = window.innerWidth <= 900;
    if (isMobile) {
      return [0, Math.round(window.innerHeight * 0.44)];
    }
    return [hasLeftPanel ? 340 : 0, 0];
  };

  const handleSelectStar = (star: BrightStar) => {
    setShowWelcome(false);
    setLookupTarget(null);
    closeRightPanels();
    setInspector({ kind: 'star', star });
    const [leftOff, bottomOff] = getViewportOffsets(showExplore);
    canvasRef.current?.panToImagePoint(star.x, star.y, 0.22, leftOff, bottomOff);
  };

  const handleSelectTourStop = (stop: TourStopLocalized, index: number) => {
    setShowWelcome(false);
    setLookupTarget(null);
    closeRightPanels();
    setTourIndex(index);
    setInspector({ kind: 'zone', zone: stop });
    const [leftOff, bottomOff] = getViewportOffsets(showExplore);
    canvasRef.current?.panToImagePoint(
      stop.x,
      stop.y,
      stop.zoomTarget,
      leftOff,
      bottomOff,
    );
  };

  const handleTourStep = (nextIdx: number) => {
    const stop = tourStops[nextIdx];
    if (!stop) return;
    setShowWelcome(false);
    setShowExplore(true);
    setShowCatalog(false);
    setTourIndex(nextIdx);
    const [leftOff, bottomOff] = getViewportOffsets(true);
    canvasRef.current?.panToImagePoint(
      stop.x,
      stop.y,
      stop.zoomTarget,
      leftOff,
      bottomOff,
    );
  };

  const handleUserInteract = useCallback(() => {
    setInteractionCount((c) => (c < 5 ? c + 1 : c));
  }, []);

  const showLearnNudge =
    Boolean(astroGuide) &&
    !showWelcome &&
    !showExplore &&
    !showCatalog &&
    !nudgeDismissed &&
    interactionCount >= 2;

  const dziUrl = activeImage ? resolveAssetUrl(activeImage.dzi_url) : null;

  return (
    <div className="app-shell">
      <TopBar
        lang={lang}
        activeImage={activeImage}
        hasAstroGuide={Boolean(astroGuide)}
        toolMode={toolMode}
        showReticle={showReticle}
        showExplore={showExplore}
        showMilkyWay={showMilkyWay}
        showCatalog={showCatalog}
        showAdjustments={showAdjustments}
        showPins={showPins}
        pinCount={activePins.length}
        onLanguageChange={handleLanguageChange}
        onToolModeChange={setToolMode}
        onToggleReticle={() => setShowReticle((v) => !v)}
        onToggleExplore={() => {
          setShowWelcome(false);
          setShowExplore((v) => !v);
          setShowCatalog(false);
        }}
        onToggleMilkyWay={() => {
          setShowWelcome(false);
          const next = !showMilkyWay;
          closeRightPanels();
          setShowMilkyWay(next);
        }}
        onToggleCatalog={() => {
          setShowWelcome(false);
          setShowCatalog((v) => !v);
          setShowExplore(false);
        }}
        onToggleAdjustments={() => {
          const next = !showAdjustments;
          closeRightPanels();
          setShowAdjustments(next);
        }}
        onTogglePins={() => {
          const next = !showPins;
          closeRightPanels();
          setShowPins(next);
        }}
        onZoomIn={() => canvasRef.current?.zoomIn()}
        onZoomOut={() => canvasRef.current?.zoomOut()}
        onResetView={() => canvasRef.current?.resetView()}
        onRotate={() => canvasRef.current?.rotate90()}
        onFullscreen={() => canvasRef.current?.toggleFullscreen()}
      />

      {activeImage && activeImage.tile_status === 'ready' && dziUrl ? (
        <SkyCanvas
          ref={canvasRef}
          dziUrl={dziUrl}
          imageWidth={activeImage.width}
          imageHeight={activeImage.height}
          toolMode={toolMode}
          showReticle={showReticle}
          adjustments={adjustments}
          pins={activePins}
          brightStars={astroGuide?.bright_stars ?? []}
          tourStops={tourStops}
          showBrightStars={showBrightStars}
          showNebulaZones={showNebulaZones}
          selectedStarId={inspector?.kind === 'star' ? inspector.star.id : null}
          selectedZoneId={
            inspector?.kind === 'zone'
              ? inspector.zone.id
              : tourIndex !== null
                ? tourStops[tourIndex]?.id ?? null
                : null
          }
          lookupTarget={lookupTarget}
          onUserInteract={handleUserInteract}
          onAddPin={handleAddPin}
          onIdentifyPoint={handleIdentifyPoint}
          onSelectStar={handleSelectStar}
          onSelectZone={handleSelectTourStop}
          onTelemetry={setTelemetry}
        />
      ) : (
        <div className="center-card">
          <div className="center-card-inner glass-panel">
            <div style={{ display: 'flex', justifyContent: 'center', color: '#38bdf8' }}>
              {activeImage?.tile_status === 'processing' ? (
                <Loader2 size={32} />
              ) : (
                <Sparkles size={32} />
              )}
            </div>

            {apiError ? (
              <>
                <h2>Backend Connection Error</h2>
                <p className="muted">{apiError}</p>
                <button className="btn btn-primary" onClick={loadCatalog}>
                  Retry
                </button>
              </>
            ) : !activeImage ? (
              <>
                <h2>No Astronomical Images Found</h2>
                <p className="muted">
                  Place high-resolution mosaics in <span className="mono">data/color_composite</span>.
                </p>
              </>
            ) : activeImage.tile_status === 'processing' ? (
              <>
                <h2>Building Deep Zoom Pyramid</h2>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.max(5, activeImage.tile_progress)}%` }}
                  />
                </div>
                <span className="mono" style={{ fontSize: 12, color: '#38bdf8' }}>
                  {activeImage.tile_progress.toFixed(1)}%
                </span>
              </>
            ) : (
              <>
                <h2>{activeImage.name}</h2>
                <button
                  className="btn btn-primary"
                  style={{ height: 38, justifyContent: 'center' }}
                  onClick={() => handleGenerateTiles(activeImage.id)}
                >
                  <Layers size={15} />
                  <span>Generate Deep Zoom Tiles</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Clean First-Load Welcome Card */}
      {showWelcome && activeImage?.tile_status === 'ready' && astroGuide && (
        <WelcomeOverlay
          lang={lang}
          onExploreFreely={() => setShowWelcome(false)}
          onStartTour={() => handleTourStep(0)}
          onOpenMilkyWay={() => {
            setShowWelcome(false);
            closeRightPanels();
            setShowMilkyWay(true);
          }}
        />
      )}

      {/* Gentle post-exploration discovery pill */}
      {showLearnNudge && (
        <div className="learn-nudge glass-panel">
          <Compass size={15} color="#38bdf8" />
          <span style={{ fontSize: 12.5 }}>{t.nudgeText}</span>
          <button
            className="btn btn-primary"
            style={{ height: 28, fontSize: 11.5 }}
            onClick={() => {
              setShowExplore(true);
              setNudgeDismissed(true);
            }}
          >
            {t.nudgeBtn}
          </button>
          <button
            className="btn btn-icon"
            style={{ width: 26, height: 26 }}
            onClick={() => setNudgeDismissed(true)}
            title="Dismiss"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {showExplore && astroGuide && !showCatalog && (
        <ExplorePanel
          lang={lang}
          guide={astroGuide}
          showBrightStars={showBrightStars}
          showNebulaZones={showNebulaZones}
          tourIndex={tourIndex}
          onToggleBrightStars={setShowBrightStars}
          onToggleNebulaZones={setShowNebulaZones}
          onStartTour={() => handleTourStep(0)}
          onExitTour={() => setTourIndex(null)}
          onTourStep={handleTourStep}
          onSelectStar={handleSelectStar}
          onSelectTourStop={handleSelectTourStop}
          onActivateIdentify={() => setToolMode('identify')}
          onOpenMilkyWay={() => {
            closeRightPanels();
            setShowMilkyWay(true);
          }}
          onClose={() => setShowExplore(false)}
        />
      )}

      {showCatalog && (
        <ImageCatalogDrawer
          images={images}
          activeImageId={activeImageId}
          loading={loading}
          onSelect={(img) => {
            setActiveImageId(img.id);
            setShowCatalog(false);
          }}
          onGenerateTiles={handleGenerateTiles}
          onRefresh={loadCatalog}
          onClose={() => setShowCatalog(false)}
        />
      )}

      {showMilkyWay && (
        <MilkyWayMap lang={lang} onClose={() => setShowMilkyWay(false)} />
      )}

      {showAdjustments && (
        <AdjustmentsPanel
          lang={lang}
          adjustments={adjustments}
          onChange={setAdjustments}
          onClose={() => setShowAdjustments(false)}
        />
      )}

      {showPins && (
        <PinsPanel
          lang={lang}
          imageName={activeImage?.name ?? null}
          pins={activePins}
          onFocusPin={(pin) => canvasRef.current?.panToImagePoint(pin.x, pin.y, 1.0)}
          onDeletePin={handleDeletePin}
          onClearPins={handleClearPins}
          onClose={() => setShowPins(false)}
        />
      )}

      {inspector && !showAdjustments && !showPins && !showMilkyWay && (
        <AstroInspectorPanel
          lang={lang}
          selection={inspector}
          onClose={() => {
            setInspector(null);
            setLookupTarget(null);
          }}
        />
      )}

      <TelemetryBar
        lang={lang}
        image={activeImage}
        wcs={astroGuide?.wcs ?? null}
        telemetry={telemetry}
      />
    </div>
  );
}

export default App;
