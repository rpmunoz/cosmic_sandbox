import { useState } from 'react';
import { ChevronDown, ChevronUp, Compass, Globe, Sparkles, X } from 'lucide-react';
import { UI_TEXT, type Language } from '../i18n/translations';

interface WelcomeOverlayProps {
  lang: Language;
  onExploreFreely: () => void;
  onStartTour: () => void;
  onOpenMilkyWay: () => void;
}

export function WelcomeOverlay({
  lang,
  onExploreFreely,
  onStartTour,
  onOpenMilkyWay,
}: WelcomeOverlayProps) {
  const [collapsed, setCollapsed] = useState(false);
  const t = UI_TEXT[lang];

  return (
    <div className={`welcome-card glass-panel ${collapsed ? 'welcome-collapsed' : ''}`}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        {collapsed ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <Sparkles size={15} color="#38bdf8" style={{ flexShrink: 0 }} />
            <span style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {t.welcomeTitle}
            </span>
          </div>
        ) : (
          <span className="badge badge-cyan">
            <Sparkles size={11} /> {t.welcomeBadge}
          </span>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          <button
            className="btn btn-icon sheet-action-btn"
            onClick={() => setCollapsed((v) => !v)}
            title={collapsed ? 'Expand' : 'Minimize'}
          >
            {collapsed ? <ChevronUp size={20} strokeWidth={2.3} /> : <ChevronDown size={20} strokeWidth={2.3} />}
          </button>
          <button
            className="btn btn-icon sheet-action-btn"
            onClick={onExploreFreely}
            title={t.welcomeExploreBtn}
          >
            <X size={19} strokeWidth={2.3} />
          </button>
        </div>
      </div>

      {!collapsed && (
        <>
          <h1 className="welcome-title">{t.welcomeTitle}</h1>
          <p className="muted welcome-body">{t.welcomeBody}</p>

          <div className="welcome-actions">
            <button className="btn btn-primary" onClick={onStartTour}>
              <Compass size={14} />
              <span>{t.welcomeTourBtn}</span>
            </button>
            <button className="btn" onClick={onExploreFreely}>
              <span>{t.welcomeExploreBtn}</span>
            </button>
            <button className="btn welcome-mw-btn" onClick={onOpenMilkyWay} title={t.milkyWay}>
              <Globe size={14} color="#38bdf8" />
              <span>{t.welcomeMilkyWayBtn}</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
