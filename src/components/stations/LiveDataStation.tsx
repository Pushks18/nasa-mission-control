import ISSTracker from '../live/ISSTracker';
import LaunchCountdown from '../live/LaunchCountdown';

export default function LiveDataStation() {
  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Header */}
      <header className="shrink-0">
        <div className="text-purple-500/60 text-[10px] tracking-[3px] mb-1">STATION 04</div>
        <h2 className="text-purple-400 text-base font-bold tracking-[4px]">LIVE TELEMETRY</h2>
        <div
          className="mt-2 h-px"
          style={{ background: 'linear-gradient(to right, rgba(168,85,247,0.4), transparent)' }}
        />
      </header>

      {/* 2-column grid */}
      <div className="grid grid-cols-2 gap-4 flex-1 min-h-0">
        <ISSTracker />
        <LaunchCountdown />
      </div>
    </div>
  );
}
