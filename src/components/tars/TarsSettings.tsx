// TarsSettings.tsx — Honesty and Humor sliders
interface TarsSettingsProps {
  honesty: number;
  humor: number;
  onHonestyChange: (v: number) => void;
  onHumorChange: (v: number) => void;
}

export default function TarsSettings({ honesty, humor, onHonestyChange, onHumorChange }: TarsSettingsProps) {
  return (
    <div
      style={{
        padding: '10px 14px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
      }}
    >
      {/* Honesty */}
      <div style={{ marginBottom: '10px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '5px',
          }}
        >
          <span
            style={{
              fontSize: '9px',
              letterSpacing: '2px',
              color: 'rgba(245, 158, 11, 0.6)',
              fontFamily: 'inherit',
            }}
          >
            HONESTY
          </span>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 'bold',
              color: '#f59e0b',
              fontFamily: 'inherit',
            }}
          >
            {honesty}%
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={honesty}
          onChange={(e) => onHonestyChange(Number(e.target.value))}
          style={{
            width: '100%',
            height: '3px',
            appearance: 'none',
            backgroundColor: 'rgba(245, 158, 11, 0.2)',
            outline: 'none',
            cursor: 'pointer',
            accentColor: '#f59e0b',
          }}
        />
      </div>

      {/* Humor */}
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '5px',
          }}
        >
          <span
            style={{
              fontSize: '9px',
              letterSpacing: '2px',
              color: 'rgba(6, 182, 212, 0.6)',
              fontFamily: 'inherit',
            }}
          >
            HUMOR
          </span>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 'bold',
              color: '#06b6d4',
              fontFamily: 'inherit',
            }}
          >
            {humor}%
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={humor}
          onChange={(e) => onHumorChange(Number(e.target.value))}
          style={{
            width: '100%',
            height: '3px',
            appearance: 'none',
            backgroundColor: 'rgba(6, 182, 212, 0.2)',
            outline: 'none',
            cursor: 'pointer',
            accentColor: '#06b6d4',
          }}
        />
      </div>
    </div>
  );
}
