// StatusBarLive.tsx — Live updates for top status bar (React island)
// Renders hidden spans that write to the DOM status bar elements every tick.
import { useEffect, useRef } from 'react';

function padZ(n: number, len = 2): string {
  return String(n).padStart(len, '0');
}

function formatMET(totalSeconds: number): string {
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${padZ(days, 3)}:${padZ(hours)}:${padZ(minutes)}:${padZ(seconds)}`;
}

function formatISS(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(1)}°${latDir} ${Math.abs(lon).toFixed(1)}°${lonDir}`;
}

function formatCountdown(isoDate: string | null): string {
  if (!isoDate) return '—';
  const diff = new Date(isoDate).getTime() - Date.now();
  if (diff <= 0) return 'NOW';
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  if (days > 0) return `${days}d ${hours}h`;
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  return `${hours}h ${padZ(minutes)}m`;
}

export default function StatusBarLive() {
  const startTime = useRef(Date.now());

  useEffect(() => {
    // ── MET Clock: ticks every second ──────────────────────────────────────
    const metEl = document.getElementById('met-clock');
    const issEl = document.getElementById('iss-coords');
    const launchEl = document.getElementById('next-launch');

    function tickMET() {
      if (!metEl) return;
      const elapsed = Math.floor((Date.now() - startTime.current) / 1000);
      metEl.textContent = `MET ${formatMET(elapsed)}`;
    }

    tickMET();
    const metInterval = setInterval(tickMET, 1000);

    // ── ISS Position: updates every 30 seconds ──────────────────────────────
    async function fetchISS() {
      try {
        const res = await fetch('/api/iss');
        if (!res.ok) return;
        const data = await res.json();
        if (issEl && typeof data.latitude === 'number' && typeof data.longitude === 'number') {
          issEl.textContent = `ISS: ${formatISS(data.latitude, data.longitude)}`;
        }
      } catch {
        // silently fail — keep last value
      }
    }

    fetchISS();
    const issInterval = setInterval(fetchISS, 30_000);

    // ── Next Launch: updates every 5 minutes ────────────────────────────────
    let nextLaunchDate: string | null = null;

    async function fetchLaunches() {
      try {
        const res = await fetch('/api/launches');
        if (!res.ok) return;
        const data = await res.json();
        // data is an array sorted by net date; pick first upcoming
        const upcoming = Array.isArray(data)
          ? data.find((l: any) => l.net && new Date(l.net).getTime() > Date.now())
          : null;
        nextLaunchDate = upcoming?.net ?? null;
        updateLaunchDisplay();
      } catch {
        // silently fail
      }
    }

    function updateLaunchDisplay() {
      if (launchEl) {
        const label = formatCountdown(nextLaunchDate);
        launchEl.textContent = `NEXT LAUNCH: ${label}`;
      }
    }

    fetchLaunches();
    const launchFetchInterval = setInterval(fetchLaunches, 5 * 60_000);
    // Also update the displayed countdown every minute so it stays fresh
    const launchDisplayInterval = setInterval(updateLaunchDisplay, 60_000);

    return () => {
      clearInterval(metInterval);
      clearInterval(issInterval);
      clearInterval(launchFetchInterval);
      clearInterval(launchDisplayInterval);
    };
  }, []);

  // This component only side-effects the DOM — renders nothing visible
  return null;
}
