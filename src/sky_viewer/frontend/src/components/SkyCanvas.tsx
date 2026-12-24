import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import OpenSeadragon from 'openseadragon';
import type { TourStopLocalized } from '../i18n/translations';
import type {
  BrightStar,
  ImageAdjustments,
  Point2D,
  SkyPin,
  ToolMode,
  ViewportTelemetry,
} from '../types';

export interface SkyCanvasHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  rotate90: () => void;
  toggleFullscreen: () => void;
  panToImagePoint: (
    x: number,
    y: number,
    targetImageZoom?: number,
    leftOffsetPx?: number,
    bottomOffsetPx?: number,
  ) => void;
}

interface SkyCanvasProps {
  dziUrl: string;
  imageWidth: number;
  imageHeight: number;
  toolMode: ToolMode;
  showReticle: boolean;
  adjustments: ImageAdjustments;
  pins: SkyPin[];
  brightStars: BrightStar[];
  tourStops: TourStopLocalized[];
  showBrightStars: boolean;
  showNebulaZones: boolean;
  selectedStarId: string | null;
  selectedZoneId: string | null;
  lookupTarget: Point2D | null;
  onUserInteract: () => void;
  onAddPin: (point: Point2D) => void;
  onIdentifyPoint: (point: Point2D) => void;
  onSelectStar: (star: BrightStar) => void;
  onSelectZone: (stop: TourStopLocalized, index: number) => void;
  onTelemetry: (telemetry: ViewportTelemetry) => void;
}

const ZONE_COLORS: Record<string, string> = {
  overview: '#38bdf8',
  gas: '#38bdf8',
  dust: '#f97316',
  stars: '#93c5fd',
  cluster: '#c084fc',
};

function buildFilterCss(adj: ImageAdjustments): string {
  const parts: string[] = [
    `brightness(${adj.brightness}%)`,
    `contrast(${adj.contrast}%)`,
    `saturate(${adj.saturation}%)`,
  ];
  if (adj.invert) {
    parts.push('invert(100%)');
  }
  switch (adj.preset) {
    case 'halpha':
      parts.push('sepia(55%) hue-rotate(-30deg) saturate(155%)');
      break;
    case 'oiii':
      parts.push('sepia(45%) hue-rotate(155deg) saturate(145%)');
      break;
    case 'grayscale':
      parts.push('grayscale(100%)');
      break;
    default:
      break;
  }
  return parts.join(' ');
}

export const SkyCanvas = forwardRef<SkyCanvasHandle, SkyCanvasProps>(
  function SkyCanvas(
    {
      dziUrl,
      imageWidth,
      imageHeight,
      toolMode,
      showReticle,
      adjustments,
      pins,
      brightStars,
      tourStops,
      showBrightStars,
      showNebulaZones,
      selectedStarId,
      selectedZoneId,
      lookupTarget,
      onUserInteract,
      onAddPin,
      onIdentifyPoint,
      onSelectStar,
      onSelectZone,
      onTelemetry,
    },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const viewerRef = useRef<OpenSeadragon.Viewer | null>(null);
    const toolModeRef = useRef<ToolMode>(toolMode);
    const onAddPinRef = useRef(onAddPin);
    const onIdentifyRef = useRef(onIdentifyPoint);
    const onTelemetryRef = useRef(onTelemetry);
    const onInteractRef = useRef(onUserInteract);
    const cursorRef = useRef<Point2D | null>(null);

    const [measurePoints, setMeasurePoints] = useState<Point2D[]>([]);
    const [, setOverlayTick] = useState(0);

    toolModeRef.current = toolMode;
    onAddPinRef.current = onAddPin;
    onIdentifyRef.current = onIdentifyPoint;
    onTelemetryRef.current = onTelemetry;
    onInteractRef.current = onUserInteract;

    useEffect(() => {
      if (toolMode !== 'measure') {
        setMeasurePoints([]);
      }
    }, [toolMode]);

    useEffect(() => {
      if (!containerRef.current) return;

      const viewer = OpenSeadragon({
        element: containerRef.current,
        tileSources: dziUrl,
        prefixUrl: '',
        showNavigationControl: false,
        showNavigator: true,
        navigatorPosition: 'BOTTOM_RIGHT',
        navigatorSizeRatio: 0.15,
        navigatorMaintainSizeRatio: true,
        navigatorAutoFade: false,
        animationTime: 0.85,
        springStiffness: 8.0,
        zoomPerScroll: 1.28,
        minZoomImageRatio: 0.5,
        maxZoomPixelRatio: 8,
        visibilityRatio: 0.35,
        constrainDuringPan: false,
        crossOriginPolicy: 'Anonymous',
        immediateRender: true,
        imageLoaderLimit: 8,
        gestureSettingsMouse: {
          clickToZoom: false,
          dblClickToZoom: true,
        },
      });

      viewerRef.current = viewer;

      const emitTelemetry = () => {
        const vp = viewer.viewport;
        if (!vp) return;
        const centerVp = vp.getCenter(true);
        const centerImg = vp.viewportToImageCoordinates(centerVp);
        const boundsVp = vp.getBounds(true);
        const topLeftImg = vp.viewportToImageCoordinates(boundsVp.getTopLeft());
        const bottomRightImg = vp.viewportToImageCoordinates(
          boundsVp.getBottomRight(),
        );
        const zoom = vp.getZoom(true);
        const imageZoom = vp.viewportToImageZoom(zoom);

        onTelemetryRef.current({
          cursorX: cursorRef.current ? cursorRef.current.x : null,
          cursorY: cursorRef.current ? cursorRef.current.y : null,
          centerX: centerImg.x,
          centerY: centerImg.y,
          zoom,
          imageZoom,
          fovWidthPx: Math.abs(bottomRightImg.x - topLeftImg.x),
          fovHeightPx: Math.abs(bottomRightImg.y - topLeftImg.y),
          rotation: vp.getRotation(),
        });
        setOverlayTick((t) => (t + 1) % 1000000);
      };

      viewer.addHandler('open', () => {
        // On portrait mobile screens, fill the viewport vertically so there is no big black bar above Orion
        const el = containerRef.current;
        const vp = viewer.viewport;
        if (el && vp && el.clientWidth < el.clientHeight) {
          const cw = el.clientWidth;
          const ch = el.clientHeight;
          const fillZoom = Math.max(cw / imageWidth, (ch / imageHeight) * 1.04);
          const fovW = cw / fillZoom;
          const fovH = ch / fillZoom;
          // Slightly center on Orion's glowing core + Running Man above the compact welcome card
          const cx = imageWidth * 0.52;
          const cy = imageHeight * 0.48;
          const tl = vp.imageToViewportCoordinates(cx - fovW / 2, cy - fovH / 2);
          const br = vp.imageToViewportCoordinates(cx + fovW / 2, cy + fovH / 2);
          vp.fitBounds(
            new OpenSeadragon.Rect(tl.x, tl.y, br.x - tl.x, br.y - tl.y),
            true,
          );
        }
        emitTelemetry();
      });
      viewer.addHandler('animation', emitTelemetry);
      viewer.addHandler('animation-finish', emitTelemetry);
      viewer.addHandler('resize', emitTelemetry);
      viewer.addHandler('rotate', emitTelemetry);
      viewer.addHandler('canvas-drag-end', () => onInteractRef.current());
      viewer.addHandler('canvas-scroll', () => onInteractRef.current());

      viewer.addHandler('canvas-click', (event) => {
        if (!event.quick) return;
        const mode = toolModeRef.current;
        if (mode === 'pan') return;

        const imgPt = viewer.viewport.viewerElementToImageCoordinates(
          event.position,
        );
        if (
          imgPt.x < 0 ||
          imgPt.y < 0 ||
          imgPt.x > imageWidth ||
          imgPt.y > imageHeight
        ) {
          return;
        }

        if (mode === 'identify') {
          onIdentifyRef.current({ x: imgPt.x, y: imgPt.y });
        } else if (mode === 'pin') {
          onAddPinRef.current({ x: imgPt.x, y: imgPt.y });
        } else if (mode === 'measure') {
          setMeasurePoints((prev) =>
            prev.length >= 2
              ? [{ x: imgPt.x, y: imgPt.y }]
              : [...prev, { x: imgPt.x, y: imgPt.y }],
          );
        }
      });

      const tracker = new OpenSeadragon.MouseTracker({
        element: viewer.canvas,
        moveHandler: (event) => {
          const pos = (event as unknown as { position?: OpenSeadragon.Point }).position;
          if (!pos || !viewer.viewport) return;
          const imgPt = viewer.viewport.viewerElementToImageCoordinates(pos);
          if (
            imgPt.x >= 0 &&
            imgPt.y >= 0 &&
            imgPt.x <= imageWidth &&
            imgPt.y <= imageHeight
          ) {
            cursorRef.current = { x: imgPt.x, y: imgPt.y };
          } else {
            cursorRef.current = null;
          }
          emitTelemetry();
        },
        leaveHandler: () => {
          cursorRef.current = null;
          emitTelemetry();
        },
      });

      return () => {
        tracker.destroy();
        viewer.destroy();
        viewerRef.current = null;
      };
    }, [dziUrl, imageWidth, imageHeight]);

    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        viewerRef.current?.viewport.zoomBy(1.5);
      },
      zoomOut: () => {
        viewerRef.current?.viewport.zoomBy(1 / 1.5);
      },
      resetView: () => {
        const vp = viewerRef.current?.viewport;
        if (!vp) return;
        vp.setRotation(0);
        vp.goHome();
      },
      rotate90: () => {
        const vp = viewerRef.current?.viewport;
        if (!vp) return;
        vp.setRotation((vp.getRotation() + 90) % 360);
      },
      toggleFullscreen: () => {
        const el = containerRef.current?.parentElement;
        if (!el) return;
        if (!document.fullscreenElement) {
          el.requestFullscreen?.().catch(() => undefined);
        } else {
          document.exitFullscreen?.().catch(() => undefined);
        }
      },
      panToImagePoint: (
        x: number,
        y: number,
        targetImageZoom = 0.18,
        leftOffsetPx = 0,
        bottomOffsetPx = 0,
      ) => {
        const vp = viewerRef.current?.viewport;
        const el = containerRef.current;
        if (!vp || !el) return;
        const containerW = el.clientWidth || window.innerWidth;
        const containerH = el.clientHeight || window.innerHeight;

        const topBarPx = 56;
        const availW = Math.max(200, containerW - leftOffsetPx);
        const availH = Math.max(200, containerH - bottomOffsetPx - topBarPx);

        let effectiveZoom = targetImageZoom;
        let targetX = x;
        let targetY = y;

        // Overview stop (Stop 1): fill cleanly without big black letterbox bars
        if (targetImageZoom <= 0.03) {
          if (leftOffsetPx === 0 && bottomOffsetPx === 0) {
            vp.goHome(false);
            return;
          }
          if (containerW < containerH) {
            // Portrait mobile: fill vertical sky above the bottom sheet with minimal black border
            effectiveZoom = Math.max(availW / imageWidth, (availH / imageHeight) * 1.06);
            targetX = imageWidth * 0.52;
            targetY = imageHeight * 0.48;
          } else {
            effectiveZoom = Math.min(availW / imageWidth, availH / imageHeight) * 0.98;
            targetX = imageWidth * 0.5;
            targetY = imageHeight * 0.5;
          }
        } else {
          // Scale zoom proportionally to available viewport so mobile shows the exact same
          // sky field-of-view as desktop instead of over-zooming on narrow screens
          const responsiveScale = Math.min(1, Math.min(availW / 1100, availH / 700));
          effectiveZoom = targetImageZoom * responsiveScale;
        }

        const fovW = containerW / effectiveZoom;
        const fovH = containerH / effectiveZoom;
        // Shift camera center to account for desktop left panel or mobile bottom sheet
        const centerImgX = targetX - (leftOffsetPx * 0.5) / effectiveZoom;
        const topOffsetPx = bottomOffsetPx > 0 ? 52 : 0;
        const verticalShiftPx = (bottomOffsetPx - topOffsetPx) * 0.5;
        const centerImgY = targetY + verticalShiftPx / effectiveZoom;
        const tl = vp.imageToViewportCoordinates(
          centerImgX - fovW / 2,
          centerImgY - fovH / 2,
        );
        const br = vp.imageToViewportCoordinates(
          centerImgX + fovW / 2,
          centerImgY + fovH / 2,
        );
        vp.fitBounds(
          new OpenSeadragon.Rect(tl.x, tl.y, br.x - tl.x, br.y - tl.y),
          false,
        );
      },
    }));

    const filterCss = useMemo(() => buildFilterCss(adjustments), [adjustments]);

    const toScreen = (pt: Point2D): Point2D | null => {
      const vp = viewerRef.current?.viewport;
      if (!vp) return null;
      try {
        const s = vp.imageToViewerElementCoordinates(
          new OpenSeadragon.Point(pt.x, pt.y),
        );
        return { x: s.x, y: s.y };
      } catch {
        return null;
      }
    };

    const projectedMeasure = measurePoints
      .map((p) => toScreen(p))
      .filter((p): p is Point2D => p !== null);

    let measureDistanceText: string | null = null;
    if (measurePoints.length === 2) {
      const dx = measurePoints[1].x - measurePoints[0].x;
      const dy = measurePoints[1].y - measurePoints[0].y;
      const dist = Math.hypot(dx, dy);
      measureDistanceText = `${dist.toFixed(1)} px (Δx ${Math.abs(dx).toFixed(0)}, Δy ${Math.abs(dy).toFixed(0)})`;
    }

    const lookupScreen = lookupTarget ? toScreen(lookupTarget) : null;
    const cursorStyle = toolMode === 'pan' ? 'grab' : 'crosshair';

    return (
      <div className="sky-canvas-wrapper" style={{ cursor: cursorStyle }}>
        <div
          ref={containerRef}
          className="osd-container"
          style={{ filter: filterCss }}
        />

        {showReticle && (
          <div className="reticle-overlay">
            <svg width="64" height="64" viewBox="0 0 64 64">
              <circle
                cx="32"
                cy="32"
                r="14"
                fill="none"
                stroke="rgba(56, 189, 248, 0.55)"
                strokeWidth="1"
              />
              <line x1="32" y1="6" x2="32" y2="22" stroke="rgba(56, 189, 248, 0.7)" strokeWidth="1" />
              <line x1="32" y1="42" x2="32" y2="58" stroke="rgba(56, 189, 248, 0.7)" strokeWidth="1" />
              <line x1="6" y1="32" x2="22" y2="32" stroke="rgba(56, 189, 248, 0.7)" strokeWidth="1" />
              <line x1="42" y1="32" x2="58" y2="32" stroke="rgba(56, 189, 248, 0.7)" strokeWidth="1" />
              <circle cx="32" cy="32" r="1.5" fill="#38bdf8" />
            </svg>
          </div>
        )}

        <svg className="canvas-overlay" width="100%" height="100%">
          {/* Subtle Nebula Zone Beacons (no cluttered big circles) */}
          {showNebulaZones &&
            tourStops
              .filter((stop) => stop.id !== 'orion_overview')
              .map((stop) => {
                const fullIdx = tourStops.findIndex((s) => s.id === stop.id);
                const screen = toScreen({ x: stop.x, y: stop.y });
                if (!screen) return null;
                const color = ZONE_COLORS[stop.category] ?? '#38bdf8';
                const isSelected = stop.id === selectedZoneId;
                const shortTitle = stop.title.replace(/^\d+\.\s*/, '');
                return (
                  <g
                    key={stop.id}
                    className="subtle-marker"
                    transform={`translate(${screen.x}, ${screen.y})`}
                    style={{ pointerEvents: 'auto', cursor: 'pointer' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectZone(stop, fullIdx);
                    }}
                  >
                    {/* Delicate glowing beacon dot + faint ring only when selected */}
                    {isSelected && (
                      <circle
                        r="22"
                        fill="none"
                        stroke={color}
                        strokeOpacity="0.42"
                        strokeWidth="1"
                      />
                    )}
                    <circle
                      r={isSelected ? 4.5 : 3.2}
                      fill={color}
                      fillOpacity={isSelected ? 0.95 : 0.75}
                      stroke="#05070e"
                      strokeWidth="1.2"
                    />
                    <text
                      x="9"
                      y="3.5"
                      fill="#f8fafc"
                      fillOpacity={isSelected ? 0.98 : 0.76}
                      fontSize="11"
                      fontWeight={isSelected ? 600 : 500}
                      fontFamily="Inter, sans-serif"
                      style={{
                        paintOrder: 'stroke',
                        stroke: '#05070e',
                        strokeWidth: 3.5,
                      }}
                    >
                      {shortTitle}
                    </text>
                  </g>
                );
              })}

          {/* Subtle Open Corner-Tick Markers for Brightest Stars */}
          {showBrightStars &&
            brightStars.map((star) => {
              const screen = toScreen({ x: star.x, y: star.y });
              if (!screen) return null;
              const isSelected = star.id === selectedStarId;
              const r = isSelected ? 12 : 9;
              const tk = 4;
              return (
                <g
                  key={star.id}
                  className="subtle-marker"
                  transform={`translate(${screen.x}, ${screen.y})`}
                  style={{ pointerEvents: 'auto', cursor: 'pointer' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectStar(star);
                  }}
                >
                  {/* Delicate open corner ticks instead of heavy boxes */}
                  <path
                    d={`M ${-r} ${-r + tk} L ${-r} ${-r} L ${-r + tk} ${-r}
                        M ${r - tk} ${-r} L ${r} ${-r} L ${r} ${-r + tk}
                        M ${r} ${r - tk} L ${r} ${r} L ${r - tk} ${r}
                        M ${-r + tk} ${r} L ${-r} ${r} L ${-r} ${r - tk}`}
                    fill="none"
                    stroke={star.color_hex}
                    strokeOpacity={isSelected ? 0.95 : 0.65}
                    strokeWidth={isSelected ? 1.6 : 1.1}
                  />
                  <text
                    x={r + 5}
                    y="3.5"
                    fill={star.color_hex}
                    fillOpacity={isSelected ? 1 : 0.8}
                    fontSize="10.5"
                    fontWeight="500"
                    fontFamily="JetBrains Mono, monospace"
                    style={{
                      paintOrder: 'stroke',
                      stroke: '#05070e',
                      strokeWidth: 3,
                    }}
                  >
                    {star.name}
                  </text>
                </g>
              );
            })}

          {/* Active SIMBAD / VizieR Lookup Target */}
          {lookupScreen && (
            <g transform={`translate(${lookupScreen.x}, ${lookupScreen.y})`}>
              <circle
                r="13"
                fill="rgba(56, 189, 248, 0.1)"
                stroke="#38bdf8"
                strokeWidth="1.4"
              />
              <line x1="-18" y1="0" x2="-7" y2="0" stroke="#38bdf8" strokeWidth="1.2" />
              <line x1="7" y1="0" x2="18" y2="0" stroke="#38bdf8" strokeWidth="1.2" />
              <line x1="0" y1="-18" x2="0" y2="-7" stroke="#38bdf8" strokeWidth="1.2" />
              <line x1="0" y1="7" x2="0" y2="18" stroke="#38bdf8" strokeWidth="1.2" />
            </g>
          )}

          {/* User Coordinate Pins */}
          {pins.map((pin) => {
            const screen = toScreen({ x: pin.x, y: pin.y });
            if (!screen) return null;
            return (
              <g key={pin.id} transform={`translate(${screen.x}, ${screen.y})`}>
                <circle
                  r="6"
                  fill="rgba(56, 189, 248, 0.2)"
                  stroke="#38bdf8"
                  strokeWidth="1.4"
                />
                <circle r="2" fill="#f8fafc" />
                <text
                  x="11"
                  y="3.5"
                  fill="#f1f5f9"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                  style={{
                    paintOrder: 'stroke',
                    stroke: '#05070e',
                    strokeWidth: 3,
                  }}
                >
                  {pin.label}
                </text>
              </g>
            );
          })}

          {/* Measurement Ruler */}
          {projectedMeasure.length >= 1 && (
            <circle
              cx={projectedMeasure[0].x}
              cy={projectedMeasure[0].y}
              r="4.5"
              fill="#f59e0b"
              stroke="#05070e"
              strokeWidth="1.4"
            />
          )}
          {projectedMeasure.length === 2 && (
            <>
              <line
                x1={projectedMeasure[0].x}
                y1={projectedMeasure[0].y}
                x2={projectedMeasure[1].x}
                y2={projectedMeasure[1].y}
                stroke="#f59e0b"
                strokeWidth="1.8"
                strokeDasharray="6 4"
              />
              <circle
                cx={projectedMeasure[1].x}
                cy={projectedMeasure[1].y}
                r="4.5"
                fill="#f59e0b"
                stroke="#05070e"
                strokeWidth="1.4"
              />
              {measureDistanceText && (
                <text
                  x={(projectedMeasure[0].x + projectedMeasure[1].x) / 2}
                  y={(projectedMeasure[0].y + projectedMeasure[1].y) / 2 - 12}
                  textAnchor="middle"
                  fill="#fde68a"
                  fontSize="12"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                  style={{
                    paintOrder: 'stroke',
                    stroke: '#05070e',
                    strokeWidth: 4,
                  }}
                >
                  {measureDistanceText}
                </text>
              )}
            </>
          )}
        </svg>
      </div>
    );
  },
);
