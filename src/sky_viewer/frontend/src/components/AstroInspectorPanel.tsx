import {
  ExternalLink,
  Loader2,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  STAR_TRANSLATIONS,
  UI_TEXT,
  type Language,
  type TourStopLocalized,
} from '../i18n/translations';
import type { AstroLookupResponse, BrightStar } from '../types';
import { formatDecDms, formatRaHms } from '../utils/wcs';

export type InspectorSelection =
  | { kind: 'star'; star: BrightStar }
  | { kind: 'zone'; zone: TourStopLocalized }
  | { kind: 'lookup'; loading: boolean; error: string | null; data: AstroLookupResponse | null };

interface AstroInspectorPanelProps {
  lang: Language;
  selection: InspectorSelection;
  onClose: () => void;
}

export function AstroInspectorPanel({
  lang,
  selection,
  onClose,
}: AstroInspectorPanelProps) {
  const t = UI_TEXT[lang];

  const buildExternalLinks = (ra: number, dec: number) => {
    const target = `${ra.toFixed(6)} ${dec >= 0 ? '+' : ''}${dec.toFixed(6)}`;
    return {
      aladin: `https://aladin.cds.unistra.fr/AladinLite/?target=${encodeURIComponent(target)}&fov=0.12&survey=P%2FDSS2%2Fcolor`,
      simbad: `https://simbad.cds.unistra.fr/simbad/sim-coo?Coord=${encodeURIComponent(target)}&Radius=25&Radius.unit=arcsec`,
      vizier: `https://vizier.cds.unistra.fr/viz-bin/VizieR-4?-c=${encodeURIComponent(target)}&-c.rs=25`,
    };
  };

  return (
    <aside className="side-panel side-panel-right glass-panel" style={{ width: 350 }}>
      <div className="panel-header">
        <div className="panel-title">
          {selection.kind === 'star' && <Star size={15} color="#93c5fd" />}
          {selection.kind === 'zone' && <Sparkles size={15} color="#f97316" />}
          {selection.kind === 'lookup' && <Search size={15} color="#38bdf8" />}
          <span>
            {selection.kind === 'star'
              ? t.starProfile
              : selection.kind === 'zone'
                ? t.nebulaRegion
                : t.objectInspector}
          </span>
        </div>
        <button className="btn btn-icon" onClick={onClose} title="Close">
          <X size={14} />
        </button>
      </div>

      <div className="panel-body">
        {selection.kind === 'star' && (() => {
          const s = selection.star;
          const loc = STAR_TRANSLATIONS[lang][s.id];
          const links = buildExternalLinks(s.ra, s.dec);
          return (
            <>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="dot" style={{ background: s.color_hex, width: 10, height: 10 }} />
                  <h3 style={{ fontSize: 16 }}>{s.name}</h3>
                </div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
                  {loc?.commonName ?? s.common_name}
                </div>
              </div>

              <div className="stat-grid">
                <div className="stat-box">
                  <span className="telemetry-key">{t.spectralType}</span>
                  <span className="mono">{s.spectral_type}</span>
                </div>
                <div className="stat-box">
                  <span className="telemetry-key">{t.magnitude}</span>
                  <span className="mono">{s.magnitude.toFixed(2)}</span>
                </div>
                <div className="stat-box">
                  <span className="telemetry-key">{t.distanceLabel}</span>
                  <span className="mono">{s.distance_ly}</span>
                </div>
                <div className="stat-box">
                  <span className="telemetry-key">{t.coordsJ2000}</span>
                  <span className="mono" style={{ fontSize: 10 }}>
                    {formatRaHms(s.ra)}
                    <br />
                    {formatDecDms(s.dec)}
                  </span>
                </div>
              </div>

              <p className="muted" style={{ fontSize: 12.5 }}>{loc?.summary ?? s.summary}</p>
              <div className="edu-card">
                <strong style={{ fontSize: 12, color: '#38bdf8' }}>{t.whyItMatters}</strong>
                <p className="muted" style={{ fontSize: 12 }}>{loc?.learnMore ?? s.learn_more}</p>
              </div>

              <div className="external-links-row">
                <a className="btn btn-primary" href={links.aladin} target="_blank" rel="noreferrer">
                  Aladin Lite <ExternalLink size={12} />
                </a>
                <a className="btn" href={links.simbad} target="_blank" rel="noreferrer">
                  SIMBAD <ExternalLink size={12} />
                </a>
                <a className="btn" href={links.vizier} target="_blank" rel="noreferrer">
                  VizieR <ExternalLink size={12} />
                </a>
              </div>
            </>
          );
        })()}

        {selection.kind === 'zone' && (() => {
          const z = selection.zone;
          const links = buildExternalLinks(z.ra, z.dec);
          return (
            <>
              <div>
                <span className="badge badge-cyan" style={{ marginBottom: 6 }}>
                  {t.categoryLabels[z.category]} · {z.scaleLabel}
                </span>
                <h3 style={{ fontSize: 16 }}>{z.title}</h3>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>{z.subtitle}</div>
              </div>

              <div className="edu-card">
                <strong style={{ fontSize: 12, color: '#f1f5f9' }}>{t.whatYouSee}</strong>
                <p className="muted" style={{ fontSize: 12 }}>{z.whatYouSee}</p>
              </div>

              <div className="edu-card">
                <strong style={{ fontSize: 12, color: '#38bdf8' }}>{t.whyColors}</strong>
                <p className="muted" style={{ fontSize: 12 }}>{z.whyTheseColors}</p>
              </div>

              <div className="edu-card">
                <strong style={{ fontSize: 12, color: '#fde68a' }}>{t.funFact}</strong>
                <p className="muted" style={{ fontSize: 12 }}>{z.funFact}</p>
              </div>

              <div className="external-links-row">
                <a className="btn btn-primary" href={links.aladin} target="_blank" rel="noreferrer">
                  Aladin Lite <ExternalLink size={12} />
                </a>
                <a className="btn" href={links.simbad} target="_blank" rel="noreferrer">
                  SIMBAD <ExternalLink size={12} />
                </a>
                <a className="btn" href={links.vizier} target="_blank" rel="noreferrer">
                  VizieR <ExternalLink size={12} />
                </a>
              </div>
            </>
          );
        })()}

        {selection.kind === 'lookup' && (
          <>
            {selection.loading ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '16px 0' }}>
                <Loader2 size={18} color="#38bdf8" />
                <span className="muted">{t.queryingCatalogs}</span>
              </div>
            ) : selection.error ? (
              <p style={{ color: '#fb7185', fontSize: 12 }}>{selection.error}</p>
            ) : selection.data ? (
              <>
                <div className="stat-box">
                  <span className="telemetry-key">{t.clickedCoord}</span>
                  <span className="mono" style={{ fontSize: 12 }}>
                    {selection.data.ra_hms} · {selection.data.dec_dms}
                  </span>
                </div>

                <div className="external-links-row">
                  <a className="btn btn-primary" href={selection.data.aladin_url} target="_blank" rel="noreferrer">
                    Aladin Lite <ExternalLink size={12} />
                  </a>
                  <a className="btn" href={selection.data.simbad_region_url} target="_blank" rel="noreferrer">
                    SIMBAD <ExternalLink size={12} />
                  </a>
                  <a className="btn" href={selection.data.vizier_url} target="_blank" rel="noreferrer">
                    VizieR <ExternalLink size={12} />
                  </a>
                </div>

                {selection.data.matches.length === 0 ? (
                  <p className="muted" style={{ fontSize: 12 }}>{t.noCatalogMatch}</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {selection.data.matches.map((m, idx) => (
                      <div key={`${m.main_id}-${idx}`} className="edu-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                          <strong style={{ fontSize: 13 }}>{m.main_id}</strong>
                          <span className="badge badge-cyan">{m.source}</span>
                        </div>
                        <div style={{ fontSize: 11.5, color: '#38bdf8', fontWeight: 500 }}>
                          {m.object_type_label}
                        </div>
                        <div className="mono" style={{ fontSize: 10.5, color: '#94a3b8' }}>
                          Sep {m.separation_arcsec}&quot;
                          {m.spectral_type ? ` · Sp ${m.spectral_type}` : ''}
                          {m.magnitude_v !== null ? ` · Mag ${m.magnitude_v}` : ''}
                          {m.distance_ly !== null ? ` · ~${Math.round(m.distance_ly).toLocaleString()} ly` : ''}
                        </div>
                        <p className="muted" style={{ fontSize: 11.5 }}>
                          {m.object_type_explainer}
                        </p>
                        {m.simbad_url && (
                          <a
                            href={m.simbad_url}
                            target="_blank"
                            rel="noreferrer"
                            className="edu-link"
                          >
                            {t.viewCatalogEntry} <ExternalLink size={11} />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : null}
          </>
        )}
      </div>
    </aside>
  );
}
