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
      <div className="flex flex-col items-center justify-center h-full gap-2 opacity-60">
        <div className="text-amber-400 text-xs tracking-[3px]">LAUNCH DATA UNAVAILABLE</div>
      </div>
    );
  }

  if (!launch || !timeLeft) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-amber-400 text-xs tracking-[3px] animate-pulse">LOADING LAUNCH DATA…</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4 border border-amber-500/30 rounded bg-black/40 h-full">
      <div className="text-amber-400 text-xs tracking-[4px] font-bold">NEXT LAUNCH</div>

      <div className="text-amber-300 text-3xl tracking-[6px] font-mono font-bold tabular-nums">
        {pad(timeLeft.days)}:{pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:{pad(timeLeft.seconds)}
      </div>
      <div className="text-amber-500/60 text-[10px] tracking-widest">DD : HH : MM : SS</div>

      <div className="mt-2 space-y-2">
        <div className="text-amber-200 text-sm tracking-wider font-semibold leading-snug">{launch.name}</div>
        <div className="text-amber-500/70 text-[11px] tracking-wider">{launch.pad}</div>
        <div className="text-amber-500/70 text-[11px] tracking-wider">{launch.location}</div>
        <span className="inline-block mt-1 px-2 py-0.5 border border-amber-400/40 text-amber-400 text-[10px] tracking-[2px] rounded">
          {launch.status}
        </span>
      </div>
    </div>
  );
}
