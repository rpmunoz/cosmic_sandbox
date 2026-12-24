import { useEffect, useRef, useState } from 'react';
import { Globe, RotateCcw, X } from 'lucide-react';
import { UI_TEXT, type Language } from '../i18n/translations';

interface MilkyWayMapProps {
  lang: Language;
  onClose: () => void;
}

interface StarPoint3D {
  x: number;
  y: number;
  z: number;
  size: number;
  color: string;
  alpha: number;
}

// Deterministic seeded PRNG so the Milky Way spiral looks crisp and consistent
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateMilkyWayPoints(): StarPoint3D[] {
  const rand = mulberry32(42026);
  const pts: StarPoint3D[] = [];

  // Galactic radius = 50 kly (diameter 100,000 ly). Units are in kly (thousands of light-years).
  // 1. Central Bar / Bulge
  for (let i = 0; i < 420; i++) {
    const u = (rand() - 0.5) * 2;
    const v = (rand() - 0.5) * 2;
    const r = Math.pow(rand(), 1.8) * 11;
    const angle = 0.45; // bar tilt
    const bx = u * r * 1.4;
    const by = v * r * 0.55;
    const x = bx * Math.cos(angle) - by * Math.sin(angle);
    const y = bx * Math.sin(angle) + by * Math.cos(angle);
    const z = (rand() - 0.5) * 3.2 * Math.exp(-r / 8);
    pts.push({
      x,
      y,
      z,
      size: 0.9 + rand() * 1.4,
      color: rand() > 0.3 ? '#fde68a' : '#fbbf24',
      alpha: 0.35 + rand() * 0.5,
    });
  }

  // 2. Four main logarithmic spiral arms + Orion Spur
  const armOffsets = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
  for (const offset of armOffsets) {
    for (let i = 0; i < 360; i++) {
      const t = rand();
      const r = 5 + t * 44; // 5 to 49 kly
      const theta = offset + 2.6 * Math.log(r / 5.0);
      const spread = (1.5 + t * 5.2) * (rand() - 0.5) * 2;
      const x = r * Math.cos(theta) + spread * Math.cos(theta + Math.PI / 2);
      const y = r * Math.sin(theta) + spread * Math.sin(theta + Math.PI / 2);
      const z = (rand() - 0.5) * 1.4;
      const isBlue = rand() > 0.38;
      pts.push({
        x,
        y,
        z,
        size: 0.7 + rand() * 1.3,
        color: isBlue ? '#93c5fd' : '#e2e8f0',
        alpha: (0.2 + rand() * 0.55) * (1 - t * 0.45),
      });
    }
  }

  // 3. Subtle Orion-Cygnus local spur passing near Sun at (0, -26, 0)
  for (let i = 0; i < 120; i++) {
    const s = (rand() - 0.5) * 16;
    const x = s + (rand() - 0.5) * 2.5;
    const y = -26 + s * 0.28 + (rand() - 0.5) * 2.5;
    const z = (rand() - 0.5) * 0.8;
    pts.push({
      x,
      y,
      z,
      size: 0.8 + rand() * 1.1,
      color: '#bae6fd',
      alpha: 0.45,
    });
  }

  return pts;
}

const GALAXY_POINTS = generateMilkyWayPoints();

// Real galactocentric positions in kly (thousands of light-years):
// Galactic Center: (0, 0, 0)
// Sun / Earth: (0, -26, 0)  -> 26,000 ly from Galactic Center
// Orion Nebula (l ≈ 209°, b ≈ -19°, d ≈ 1.344 kly):
//   Looking from Sun (0, -26, 0): Galactic Center is +Y (l=0°), Anticenter is -Y (l=180°).
//   l=209° is 29° past anticenter toward -X, and b=-19° is slightly below the galactic plane (-Z).
const SUN_POS = { x: 0, y: -26, z: 0 };
const ORION_DIST_KLY = 1.344;
const ORION_L_RAD = (209 * Math.PI) / 180;
const ORION_B_RAD = (-19 * Math.PI) / 180;
const ORION_POS = {
  x: SUN_POS.x + ORION_DIST_KLY * Math.cos(ORION_B_RAD) * Math.sin(ORION_L_RAD),
  y: SUN_POS.y + ORION_DIST_KLY * Math.cos(ORION_B_RAD) * Math.cos(ORION_L_RAD),
  z: SUN_POS.z + ORION_DIST_KLY * Math.sin(ORION_B_RAD),
};

export function MilkyWayMap({ lang, onClose }: MilkyWayMapProps) {
  const t = UI_TEXT[lang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [yaw, setYaw] = useState<number>(0.42);
  const [pitch, setPitch] = useState<number>(0.72);
  const [zoomMode, setZoomMode] = useState<'galaxy' | 'local'>('galaxy');
  const draggingRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = 320;
    const height = 230;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Clear with deep space background
    ctx.fillStyle = '#040711';
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const focus = zoomMode === 'galaxy' ? { x: 0, y: -6, z: 0 } : SUN_POS;
    const scale = zoomMode === 'galaxy' ? 2.65 : 14.0;

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    const project = (p: { x: number; y: number; z: number }) => {
      const rx = p.x - focus.x;
      const ry = p.y - focus.y;
      const rz = p.z - focus.z;
      // Rotate around Z (yaw)
      const x1 = rx * cosY - ry * sinY;
      const y1 = rx * sinY + ry * cosY;
      // Tilt around X (pitch)
      const y2 = y1 * cosP - rz * sinP;
      const z2 = y1 * sinP + rz * cosP;
      const persp = 260 / (260 + z2 * 1.4);
      return {
        sx: cx + x1 * scale * persp,
        sy: cy + y2 * scale * persp,
        depth: z2,
        persp,
      };
    };

    // Draw subtle distance rings around Galactic Center (25 kly, 50 kly)
    const rings = zoomMode === 'galaxy' ? [26, 50] : [1.344, 5, 10];
    const ringOrigin = zoomMode === 'galaxy' ? { x: 0, y: 0, z: 0 } : SUN_POS;
    for (const r of rings) {
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const pt = project({
          x: ringOrigin.x + r * Math.cos(a),
          y: ringOrigin.y + r * Math.sin(a),
          z: ringOrigin.z,
        });
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.strokeStyle =
        r === 26
          ? 'rgba(56, 189, 248, 0.16)'
          : r === 1.344
            ? 'rgba(249, 115, 22, 0.35)'
            : 'rgba(148, 163, 184, 0.12)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw galaxy glow at core
    const coreP = project({ x: 0, y: 0, z: 0 });
    const grad = ctx.createRadialGradient(
      coreP.sx,
      coreP.sy,
      1,
      coreP.sx,
      coreP.sy,
      zoomMode === 'galaxy' ? 32 : 70,
    );
    grad.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
    grad.addColorStop(0.45, 'rgba(251, 191, 36, 0.16)');
    grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(coreP.sx, coreP.sy, zoomMode === 'galaxy' ? 32 : 70, 0, Math.PI * 2);
    ctx.fill();

    // Draw spiral star points
    for (const pt of GALAXY_POINTS) {
      const pr = project(pt);
      if (pr.sx < -4 || pr.sx > width + 4 || pr.sy < -4 || pr.sy > height + 4) continue;
      ctx.globalAlpha = pt.alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pr.sx, pr.sy, pt.size * pr.persp, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Project key landmarks
    const sunP = project(SUN_POS);
    const orionP = project(ORION_POS);

    // Line from Galactic Center -> Sun (26,000 ly)
    if (zoomMode === 'galaxy') {
      ctx.beginPath();
      ctx.moveTo(coreP.sx, coreP.sy);
      ctx.lineTo(sunP.sx, sunP.sy);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Sightline cone from Sun -> Orion Nebula (extended slightly in galaxy mode so direction is unmistakable)
    const dirLen = zoomMode === 'galaxy' ? 14 : 5.5;
    const lookEnd = project({
      x: SUN_POS.x + dirLen * Math.cos(ORION_B_RAD) * Math.sin(ORION_L_RAD),
      y: SUN_POS.y + dirLen * Math.cos(ORION_B_RAD) * Math.cos(ORION_L_RAD),
      z: SUN_POS.z + dirLen * Math.sin(ORION_B_RAD),
    });

    // Translucent viewing cone
    const coneAngle = Math.atan2(lookEnd.sy - sunP.sy, lookEnd.sx - sunP.sx);
    const coneLen = Math.hypot(lookEnd.sx - sunP.sx, lookEnd.sy - sunP.sy);
    ctx.beginPath();
    ctx.moveTo(sunP.sx, sunP.sy);
    ctx.lineTo(
      sunP.sx + Math.cos(coneAngle - 0.18) * coneLen,
      sunP.sy + Math.sin(coneAngle - 0.18) * coneLen,
    );
    ctx.lineTo(
      sunP.sx + Math.cos(coneAngle + 0.18) * coneLen,
      sunP.sy + Math.sin(coneAngle + 0.18) * coneLen,
    );
    ctx.closePath();
    ctx.fillStyle = 'rgba(249, 115, 22, 0.16)';
    ctx.fill();

    // Sightline arrow Sun -> Orion
    ctx.beginPath();
    ctx.moveTo(sunP.sx, sunP.sy);
    ctx.lineTo(orionP.sx, orionP.sy);
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw Galactic Center dot
    ctx.beginPath();
    ctx.arc(coreP.sx, coreP.sy, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#fde047';
    ctx.fill();

    // Draw Sun / Earth dot
    ctx.beginPath();
    ctx.arc(sunP.sx, sunP.sy, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.fill();
    ctx.stroke();

    // Draw Orion Nebula dot
    ctx.beginPath();
    ctx.arc(orionP.sx, orionP.sy, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#f97316';
    ctx.strokeStyle = '#fff7ed';
    ctx.lineWidth = 1.4;
    ctx.fill();
    ctx.stroke();

    // Labels
    ctx.font = '600 10.5px Inter, sans-serif';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#040711';

    const drawLabel = (text: string, x: number, y: number, color: string) => {
      ctx.strokeText(text, x, y);
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
    };

    if (zoomMode === 'galaxy') {
      drawLabel(t.milkyWayGalacticCenter, coreP.sx + 8, coreP.sy - 6, '#fde68a');
    }
    drawLabel(t.milkyWaySun, sunP.sx + 8, sunP.sy - 6, '#7dd3fc');
    drawLabel(t.milkyWayOrion, orionP.sx + 8, orionP.sy + 14, '#fdba74');
  }, [yaw, pitch, zoomMode, t]);

  return (
    <aside className="side-panel side-panel-right glass-panel" style={{ width: 350 }}>
      <div className="panel-header">
        <div className="panel-title">
          <Globe size={15} color="#38bdf8" />
          <span>{t.milkyWayTitle}</span>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            className="btn btn-icon"
            onClick={() => {
              setYaw(0.42);
              setPitch(0.72);
            }}
            title={t.resetView}
          >
            <RotateCcw size={13} />
          </button>
          <button className="btn btn-icon" onClick={onClose} title="Close">
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="panel-body">
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            className={`btn ${zoomMode === 'galaxy' ? 'btn-active' : ''}`}
            style={{ flex: 1 }}
            onClick={() => setZoomMode('galaxy')}
          >
            {t.milkyWayFullBtn}
          </button>
          <button
            className={`btn ${zoomMode === 'local' ? 'btn-active' : ''}`}
            style={{ flex: 1 }}
            onClick={() => setZoomMode('local')}
          >
            {t.milkyWayLocalBtn}
          </button>
        </div>

        <div
          className="milkyway-canvas-wrap"
          onPointerDown={(e) => {
            draggingRef.current = { active: true, x: e.clientX, y: e.clientY };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current.active) return;
            const dx = e.clientX - draggingRef.current.x;
            const dy = e.clientY - draggingRef.current.y;
            draggingRef.current = { active: true, x: e.clientX, y: e.clientY };
            setYaw((v) => v + dx * 0.012);
            setPitch((v) => Math.max(0.08, Math.min(1.48, v + dy * 0.012)));
          }}
          onPointerUp={() => {
            draggingRef.current.active = false;
          }}
          onWheel={(e) => {
            e.preventDefault();
            if (e.deltaY < 0) setZoomMode('local');
            else setZoomMode('galaxy');
          }}
        >
          <canvas ref={canvasRef} style={{ width: '100%', height: 230, display: 'block' }} />
          <div className="milkyway-hint">{t.milkyWayHint}</div>
        </div>

        <div className="edu-card" style={{ gap: 7 }}>
          <div className="scale-fact">
            <span className="dot" style={{ background: '#f97316' }} />
            <span>{t.milkyWayScale1}</span>
          </div>
          <div className="scale-fact">
            <span className="dot" style={{ background: '#fde047' }} />
            <span>{t.milkyWayScale2}</span>
          </div>
          <div className="scale-fact">
            <span className="dot" style={{ background: '#93c5fd' }} />
            <span>{t.milkyWayScale3}</span>
          </div>
        </div>

        <p className="muted" style={{ fontSize: 12 }}>
          {t.milkyWayLookNote}
        </p>
      </div>
    </aside>
  );
}
