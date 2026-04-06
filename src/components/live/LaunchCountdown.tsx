import { useEffect, useState } from 'react';

interface Launch {
  name: string;
  net: string;
  pad: string;
  location: string;
  status: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeTimeLeft(net: string): TimeLeft {
  const diff = new Date(net).getTime() - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export default function LaunchCountdown() {
  const [launch, setLaunch] = useState<Launch | null>(null);
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch('/api/launches')
      .then((r) => r.json())
      .then((data: Launch[]) => {
        if (data && data.length > 0) {
          setLaunch(data[0]);
          setTimeLeft(computeTimeLeft(data[0].net));
        } else {
          setError(true);
        }
      })
      .catch(() => setError(true));
  }, []);

  useEffect(() => {
    if (!launch) return;
    const id = setInterval(() => {
      setTimeLeft(computeTimeLeft(launch.net));
    }, 1000);
    return () => clearInterval(id);
  }, [launch]);

  if (error) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        gap: 8,
        opacity: 0.6,
      }}>
        <div style={{ color: '#fbbf24', fontSize: 12, letterSpacing: '3px' }}>LAUNCH DATA UNAVAILABLE</div>
      </div>
    );
  }

  if (!launch || !timeLeft) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <div style={{ color: '#fbbf24', fontSize: 12, letterSpacing: '3px' }}>LOADING LAUNCH DATA…</div>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
      padding: 16,
      border: '1px solid rgba(245,158,11,0.3)',
      borderRadius: 6,
      background: 'rgba(0,0,0,0.4)',
      height: '100%',
    }}>
      <div style={{ color: '#fbbf24', fontSize: 12, letterSpacing: '4px', fontWeight: 'bold' }}>NEXT LAUNCH</div>

      <div style={{ color: '#fcd34d', fontSize: 30, letterSpacing: '6px', fontFamily: 'monospace', fontWeight: 'bold', fontVariantNumeric: 'tabular-nums' }}>
        {pad(timeLeft.days)}:{pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:{pad(timeLeft.seconds)}
      </div>
      <div style={{ color: 'rgba(245,158,11,0.6)', fontSize: 10, letterSpacing: '0.1em' }}>DD : HH : MM : SS</div>

      <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ color: '#fde68a', fontSize: 14, letterSpacing: '0.05em', fontWeight: 600, lineHeight: 1.3 }}>{launch.name}</div>
        <div style={{ color: 'rgba(245,158,11,0.7)', fontSize: 11, letterSpacing: '0.05em' }}>{launch.pad}</div>
        <div style={{ color: 'rgba(245,158,11,0.7)', fontSize: 11, letterSpacing: '0.05em' }}>{launch.location}</div>
        <span style={{
          display: 'inline-block',
          marginTop: 4,
          padding: '2px 8px',
          border: '1px solid rgba(251,191,36,0.4)',
          color: '#fbbf24',
          fontSize: 10,
          letterSpacing: '2px',
          borderRadius: 4,
        }}>
          {launch.status}
        </span>
      </div>
    </div>
  );
}
