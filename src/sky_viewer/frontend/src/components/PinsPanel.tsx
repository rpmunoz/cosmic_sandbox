import { Download, MapPin, Trash2, X } from 'lucide-react';
import { UI_TEXT, type Language } from '../i18n/translations';
import type { SkyPin } from '../types';

interface PinsPanelProps {
  lang: Language;
  imageName: string | null;
  pins: SkyPin[];
  onFocusPin: (pin: SkyPin) => void;
  onDeletePin: (id: string) => void;
  onClearPins: () => void;
  onClose: () => void;
}

export function PinsPanel({
  lang,
  imageName,
  pins,
  onFocusPin,
  onDeletePin,
  onClearPins,
  onClose,
}: PinsPanelProps) {
  const t = UI_TEXT[lang];

  const handleExport = () => {
    const payload = {
      image: imageName,
      exportedAt: new Date().toISOString(),
      pins,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sky-pins-${(imageName ?? 'image').toLowerCase().replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <aside className="side-panel side-panel-right glass-panel">
      <div className="panel-header">
        <div className="panel-title">
          <MapPin size={15} color="#38bdf8" />
          <span>{t.pinsTitle}</span>
          <span className="badge badge-cyan">{pins.length}</span>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {pins.length > 0 && (
            <>
              <button
                className="btn btn-icon"
                onClick={handleExport}
                title="Export JSON"
              >
                <Download size={13} />
              </button>
              <button
                className="btn btn-icon"
                onClick={onClearPins}
                title="Clear All"
              >
                <Trash2 size={13} />
              </button>
            </>
          )}
          <button className="btn btn-icon" onClick={onClose} title="Close">
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="panel-body">
        {pins.length === 0 ? (
          <p className="muted">{t.pinsEmpty}</p>
        ) : (
          pins.map((pin) => (
            <div key={pin.id} className="pin-item">
              <div className="pin-item-info" onClick={() => onFocusPin(pin)}>
                <span className="pin-label">{pin.label}</span>
                <span className="pin-coords">
                  X {Math.round(pin.x).toLocaleString()} · Y {Math.round(pin.y).toLocaleString()}
                </span>
              </div>
              <button
                className="btn btn-icon"
                onClick={() => onDeletePin(pin.id)}
                title="Remove"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
