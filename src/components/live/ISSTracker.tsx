import { useEffect, useRef, useState } from 'react';

interface ISSData {
  latitude: number;
  longitude: number;
  altitude: number;
  velocity: number;
}

export default function ISSTracker() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const [issData, setIssData] = useState<ISSData | null>(null);
  const [error, setError] = useState(false);

  async function fetchISS() {
    try {
      const res = await fetch('/api/iss');
      if (!res.ok) throw new Error('ISS fetch failed');
      const data: ISSData = await res.json();
      setIssData(data);
      return data;
    } catch {
      setError(true);
      return null;
    }
  }

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval>;
    let destroyed = false;

    async function initMap() {
      const L = (await import('leaflet')).default;

      if (destroyed || !mapRef.current) return;

      // Init map once
      if (!mapInstanceRef.current) {
        const map = L.map(mapRef.current, {
          zoomControl: false,
          attributionControl: false,
          scrollWheelZoom: false,
          dragging: false,
          touchZoom: false,
          doubleClickZoom: false,
          boxZoom: false,
          keyboard: false,
        }).setView([0, 0], 2);

        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
          maxZoom: 6,
        }).addTo(map);

        mapInstanceRef.current = map;

        // Create a purple glowing dot icon
        const glowIcon = L.divIcon({
          className: '',
          html: `<div style="
            width: 14px;
            height: 14px;
            border-radius: 50%;
            background: #a855f7;
            box-shadow: 0 0 8px 4px rgba(168,85,247,0.7), 0 0 20px 8px rgba(168,85,247,0.3);
          "></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });

        markerRef.current = L.marker([0, 0], { icon: glowIcon }).addTo(map);

        // Force Leaflet to recalculate size after DOM is fully rendered
        setTimeout(() => { map.invalidateSize(); }, 100);
      }

      // Fetch initial position
      const data = await fetchISS();
      if (data && mapInstanceRef.current && markerRef.current) {
        markerRef.current.setLatLng([data.latitude, data.longitude]);
        mapInstanceRef.current.panTo([data.latitude, data.longitude], { animate: true, duration: 1 });
      }

      // Poll every 5 seconds
      intervalId = setInterval(async () => {
        const updated = await fetchISS();
        if (updated && mapInstanceRef.current && markerRef.current && !destroyed) {
          markerRef.current.setLatLng([updated.latitude, updated.longitude]);
          mapInstanceRef.current.panTo([updated.latitude, updated.longitude], { animate: true, duration: 1 });
        }
      }, 5000);
    }

    initMap();

    return () => {
      destroyed = true;
      clearInterval(intervalId);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
    };
  }, []);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-2 opacity-60 border border-purple-500/30 rounded bg-black/40">
        <div className="text-purple-400 text-xs tracking-[3px]">ISS DATA UNAVAILABLE</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 border border-purple-500/30 rounded bg-black/40 overflow-hidden h-full">
      {/* Stats row */}
      <div className="flex gap-4 px-4 pt-3 pb-1 shrink-0">
        {issData ? (
          <>
            <div className="flex flex-col">
              <span className="text-purple-500/60 text-[9px] tracking-[2px]">LATITUDE</span>
              <span className="text-purple-300 text-xs tracking-wider font-mono">
                {issData.latitude.toFixed(4)}°
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-purple-500/60 text-[9px] tracking-[2px]">LONGITUDE</span>
              <span className="text-purple-300 text-xs tracking-wider font-mono">
                {issData.longitude.toFixed(4)}°
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-purple-500/60 text-[9px] tracking-[2px]">ALTITUDE</span>
              <span className="text-purple-300 text-xs tracking-wider font-mono">{issData.altitude} km</span>
            </div>
            <div className="flex flex-col">
              <span className="text-purple-500/60 text-[9px] tracking-[2px]">VELOCITY</span>
              <span className="text-purple-300 text-xs tracking-wider font-mono">
                {issData.velocity.toLocaleString()} km/h
              </span>
            </div>
          </>
        ) : (
          <div className="text-purple-400 text-[10px] tracking-[3px] animate-pulse">ACQUIRING SIGNAL…</div>
        )}
      </div>

      {/* Map */}
      <div ref={mapRef} className="flex-1 min-h-0" style={{ width: '100%', minHeight: '180px', height: '300px' }} />
    </div>
  );
}
