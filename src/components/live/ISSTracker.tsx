import { useEffect, useRef, useState } from 'react';

interface ISSData {
  latitude: number;
  longitude: number;
  altitude: number;
  velocity: number;
}

// Simple world map drawn with canvas — no external dependencies
export default function ISSTracker() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [issData, setIssData] = useState<ISSData | null>(null);
  const issRef = useRef<ISSData | null>(null);

  async function fetchISS() {
    try {
      const res = await fetch('/api/iss');
      if (!res.ok) return;
      const data: ISSData = await res.json();
      setIssData(data);
      issRef.current = data;
    } catch {}
  }

  useEffect(() => {
    fetchISS();
    const interval = setInterval(fetchISS, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const trailPoints: { x: number; y: number; age: number }[] = [];

    function draw() {
      const w = canvas!.width;
      const h = canvas!.height;

      // Dark background
      ctx!.fillStyle = '#0a0e17';
      ctx!.fillRect(0, 0, w, h);

      // Grid lines (latitude/longitude)
      ctx!.strokeStyle = 'rgba(168, 85, 247, 0.08)';
      ctx!.lineWidth = 1;

      // Latitude lines
      for (let lat = -60; lat <= 60; lat += 30) {
        const y = h / 2 - (lat / 90) * (h / 2);
        ctx!.beginPath();
        ctx!.moveTo(0, y);
        ctx!.lineTo(w, y);
        ctx!.stroke();
      }

      // Longitude lines
      for (let lon = -150; lon <= 180; lon += 30) {
        const x = (lon + 180) / 360 * w;
        ctx!.beginPath();
        ctx!.moveTo(x, 0);
        ctx!.lineTo(x, h);
        ctx!.stroke();
      }

      // Equator (brighter)
      ctx!.strokeStyle = 'rgba(168, 85, 247, 0.15)';
      ctx!.beginPath();
      ctx!.moveTo(0, h / 2);
      ctx!.lineTo(w, h / 2);
      ctx!.stroke();

      // Draw simplified continent outlines as filled regions
      // Use a very simple coastline approximation
      ctx!.fillStyle = 'rgba(168, 85, 247, 0.12)';
      ctx!.strokeStyle = 'rgba(168, 85, 247, 0.25)';
      ctx!.lineWidth = 0.5;

      // Helper to convert lat/lon to canvas coords
      function toXY(lat: number, lon: number): [number, number] {
        return [(lon + 180) / 360 * w, h / 2 - (lat / 90) * (h / 2)];
      }

      // Simple continent rectangles (approximate)
      const continents = [
        // North America
        [{ lat: 50, lon: -130 }, { lat: 50, lon: -60 }, { lat: 25, lon: -80 }, { lat: 15, lon: -100 }, { lat: 30, lon: -120 }],
        // South America
        [{ lat: 10, lon: -80 }, { lat: 10, lon: -35 }, { lat: -5, lon: -35 }, { lat: -35, lon: -55 }, { lat: -55, lon: -70 }, { lat: -20, lon: -70 }],
        // Europe
        [{ lat: 55, lon: -10 }, { lat: 60, lon: 40 }, { lat: 45, lon: 30 }, { lat: 35, lon: -10 }],
        // Africa
        [{ lat: 35, lon: -15 }, { lat: 35, lon: 45 }, { lat: 10, lon: 50 }, { lat: -35, lon: 30 }, { lat: -35, lon: 15 }, { lat: 5, lon: -15 }],
        // Asia
        [{ lat: 60, lon: 40 }, { lat: 65, lon: 180 }, { lat: 35, lon: 140 }, { lat: 10, lon: 105 }, { lat: 25, lon: 60 }, { lat: 45, lon: 50 }],
        // Australia
        [{ lat: -10, lon: 115 }, { lat: -10, lon: 155 }, { lat: -40, lon: 150 }, { lat: -35, lon: 115 }],
      ];

      for (const cont of continents) {
        ctx!.beginPath();
        const [sx, sy] = toXY(cont[0].lat, cont[0].lon);
        ctx!.moveTo(sx, sy);
        for (let i = 1; i < cont.length; i++) {
          const [cx, cy] = toXY(cont[i].lat, cont[i].lon);
          ctx!.lineTo(cx, cy);
        }
        ctx!.closePath();
        ctx!.fill();
        ctx!.stroke();
      }

      // ISS position
      const data = issRef.current;
      if (data) {
        const [ix, iy] = toXY(data.latitude, data.longitude);

        // Add to trail
        trailPoints.push({ x: ix, y: iy, age: 0 });
        if (trailPoints.length > 100) trailPoints.shift();

        // Draw trail
        for (let i = 0; i < trailPoints.length; i++) {
          const p = trailPoints[i];
          p.age += 0.01;
          const alpha = Math.max(0, 1 - p.age);
          ctx!.beginPath();
          ctx!.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(168, 85, 247, ${alpha * 0.4})`;
          ctx!.fill();
        }

        // ISS dot with glow
        ctx!.beginPath();
        ctx!.arc(ix, iy, 8, 0, Math.PI * 2);
        ctx!.fillStyle = 'rgba(168, 85, 247, 0.2)';
        ctx!.fill();

        ctx!.beginPath();
        ctx!.arc(ix, iy, 5, 0, Math.PI * 2);
        ctx!.fillStyle = '#a855f7';
        ctx!.shadowColor = '#a855f7';
        ctx!.shadowBlur = 15;
        ctx!.fill();
        ctx!.shadowBlur = 0;

        // Label
        ctx!.font = '10px monospace';
        ctx!.fillStyle = '#a855f7';
        ctx!.fillText('ISS', ix + 10, iy - 5);
      }

      animId = requestAnimationFrame(draw);
    }

    // Set canvas size
    const parent = canvas.parentElement;
    if (parent) {
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    }

    draw();

    const resizeObserver = new ResizeObserver(() => {
      const parent = canvas!.parentElement;
      if (parent) {
        canvas!.width = parent.clientWidth;
        canvas!.height = parent.clientHeight;
      }
    });
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      border: '1px solid rgba(168,85,247,0.3)',
      borderRadius: 6,
      background: 'rgba(0,0,0,0.4)',
      overflow: 'hidden',
    }}>
      {/* Stats row */}
      <div style={{ display: 'flex', gap: 24, padding: '12px 16px', borderBottom: '1px solid rgba(168,85,247,0.15)' }}>
        {issData ? (
          <>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ color: 'rgba(168,85,247,0.6)', fontSize: 9, letterSpacing: 2, fontFamily: 'ui-monospace, monospace' }}>LATITUDE</span>
              <span style={{ color: '#c4b5fd', fontSize: 13, fontFamily: 'ui-monospace, monospace' }}>{issData.latitude.toFixed(4)}°</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ color: 'rgba(168,85,247,0.6)', fontSize: 9, letterSpacing: 2, fontFamily: 'ui-monospace, monospace' }}>LONGITUDE</span>
              <span style={{ color: '#c4b5fd', fontSize: 13, fontFamily: 'ui-monospace, monospace' }}>{issData.longitude.toFixed(4)}°</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ color: 'rgba(168,85,247,0.6)', fontSize: 9, letterSpacing: 2, fontFamily: 'ui-monospace, monospace' }}>ALTITUDE</span>
              <span style={{ color: '#c4b5fd', fontSize: 13, fontFamily: 'ui-monospace, monospace' }}>{issData.altitude} km</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ color: 'rgba(168,85,247,0.6)', fontSize: 9, letterSpacing: 2, fontFamily: 'ui-monospace, monospace' }}>VELOCITY</span>
              <span style={{ color: '#c4b5fd', fontSize: 13, fontFamily: 'ui-monospace, monospace' }}>{issData.velocity.toLocaleString()} km/h</span>
            </div>
          </>
        ) : (
          <span style={{ color: '#a855f7', fontSize: 11, letterSpacing: 3, fontFamily: 'ui-monospace, monospace' }}>ACQUIRING SIGNAL...</span>
        )}
      </div>

      {/* Canvas map */}
      <div style={{ width: '100%', height: 300 }}>
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
      </div>
    </div>
  );
}
