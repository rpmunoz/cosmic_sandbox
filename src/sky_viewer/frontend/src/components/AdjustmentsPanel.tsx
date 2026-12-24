import { RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { UI_TEXT, type Language } from '../i18n/translations';
import {
  DEFAULT_ADJUSTMENTS,
  type ColorPreset,
  type ImageAdjustments,
} from '../types';

interface AdjustmentsPanelProps {
  lang: Language;
  adjustments: ImageAdjustments;
  onChange: (next: ImageAdjustments) => void;
  onClose: () => void;
}

const PRESET_IDS: ColorPreset[] = [
  'original',
  'negative',
  'halpha',
  'oiii',
  'grayscale',
];

export function AdjustmentsPanel({
  lang,
  adjustments,
  onChange,
  onClose,
}: AdjustmentsPanelProps) {
  const t = UI_TEXT[lang];

  const applyPreset = (preset: ColorPreset) => {
    if (preset === 'original') {
      onChange({ ...DEFAULT_ADJUSTMENTS });
    } else if (preset === 'negative') {
      onChange({ ...adjustments, preset, invert: true });
    } else {
      onChange({ ...adjustments, preset, invert: false });
    }
  };

  return (
    <aside className="side-panel side-panel-right glass-panel">
      <div className="panel-header">
        <div className="panel-title">
          <SlidersHorizontal size={15} color="#38bdf8" />
          <span>{t.adjustmentsTitle}</span>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            className="btn btn-icon"
            onClick={() => onChange({ ...DEFAULT_ADJUSTMENTS })}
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
        <div className="control-row">
          <div className="control-label">
            <span>{t.brightness}</span>
            <span className="control-value">{adjustments.brightness}%</span>
          </div>
          <input
            type="range"
            min={40}
            max={260}
            value={adjustments.brightness}
            onChange={(e) =>
              onChange({ ...adjustments, brightness: Number(e.target.value) })
            }
          />
        </div>

        <div className="control-row">
          <div className="control-label">
            <span>{t.contrast}</span>
            <span className="control-value">{adjustments.contrast}%</span>
          </div>
          <input
            type="range"
            min={40}
            max={260}
            value={adjustments.contrast}
            onChange={(e) =>
              onChange({ ...adjustments, contrast: Number(e.target.value) })
            }
          />
        </div>

        <div className="control-row">
          <div className="control-label">
            <span>{t.saturation}</span>
            <span className="control-value">{adjustments.saturation}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={250}
            value={adjustments.saturation}
            onChange={(e) =>
              onChange({ ...adjustments, saturation: Number(e.target.value) })
            }
          />
        </div>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 12,
            color: '#cbd5e1',
            cursor: 'pointer',
          }}
        >
          <span>{t.invertLabel}</span>
          <input
            type="checkbox"
            checked={adjustments.invert}
            onChange={(e) =>
              onChange({ ...adjustments, invert: e.target.checked })
            }
          />
        </label>

        <div className="control-row">
          <span className="control-label">{t.presetsLabel}</span>
          <div className="preset-grid">
            {PRESET_IDS.map((pid) => (
              <button
                key={pid}
                className={`btn ${adjustments.preset === pid ? 'btn-active' : ''}`}
                onClick={() => applyPreset(pid)}
              >
                {t.presets[pid]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
