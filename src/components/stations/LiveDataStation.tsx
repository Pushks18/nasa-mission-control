import ISSTracker from '../live/ISSTracker';
import LaunchCountdown from '../live/LaunchCountdown';

export default function LiveDataStation() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: '100%' }}>
      {/* Header */}
      <header style={{ flexShrink: 0 }}>
        <div style={{ color: 'rgba(168,85,247,0.6)', fontSize: 10, letterSpacing: '3px', marginBottom: 4 }}>STATION 04</div>
        <h2 style={{ color: '#c084fc', fontSize: 16, fontWeight: 'bold', letterSpacing: '4px', margin: 0 }}>LIVE TELEMETRY</h2>
        <div
          style={{
            marginTop: 8,
            height: 1,
            background: 'linear-gradient(to right, rgba(168,85,247,0.4), transparent)',
          }}
        />
      </header>

      {/* Vertical stack layout */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: 1, minHeight: 0 }}>
        <div style={{ flex: '0 0 auto' }}>
          <ISSTracker />
        </div>
        <div style={{ flex: 1 }}>
          <LaunchCountdown />
        </div>
      </div>
    </div>
  );
}
