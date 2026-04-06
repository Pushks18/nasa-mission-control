import { useEffect, useRef, useState } from 'react';

interface ISSData {
  latitude: number;
  longitude: number;
  altitude: number;
  velocity: number;
}

export default function ISSTracker() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const leafletRef = useRef<any>(null);
  const [issData, setIssData] = useState<ISSData | null>(null);
  const issRef = useRef<ISSData | null>(null);
  const initAttempted = useRef(false);

  async function fetchISS() {
    try {
      const res = await fetch('/api/iss');
      if (!res.ok) return;
      const data: ISSData = await res.json();
      setIssData(data);
      issRef.current = data;
    } catch {}
  }

  // Fetch ISS data on interval
  useEffect(() => {
    fetchISS();
    const interval = setInterval(fetchISS, 5000);
    return () => clearInterval(interval);
  }, []);

  // Initialize map — with retry logic for visibility
  useEffect(() => {
    let destroyed = false;
    let retryTimer: ReturnType<typeof setTimeout>;

    async function tryInitMap() {
      if (destroyed || initAttempted.current) return;

      const container = mapContainerRef.current;
      if (!container) return;

      // Check if container has actual dimensions
      const rect = container.getBoundingClientRect();
      if (rect.width < 50 || rect.height < 50) {
        // Container not visible yet — retry in 500ms
        retryTimer = setTimeout(tryInitMap, 500);
        return;
      }

      initAttempted.current = true;

      // Dynamically import leaflet
      const L = (await import('leaflet')).default;
      leafletRef.current = L;

      if (destroyed) return;

      // Inject Leaflet CSS if not already present
      if (!document.getElementById('leaflet-css-injected')) {
        const link = document.createElement('link');
        link.id = 'leaflet-css-injected';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
        // Wait for CSS to load
        await new Promise(resolve => {
          link.onload = resolve;
          setTimeout(resolve, 2000); // fallback timeout
        });
      }

      if (destroyed) return;

      // Create map
      const map = L.map(container, {
        center: [20, 0],
        zoom: 2,
        zoomControl: false,
        attributionControl: false,
        scrollWheelZoom: false,
        dragging: false,
        touchZoom: false,
        doubleClickZoom: false,
        boxZoom: false,
        keyboard: false,
      });

      // Use CartoDB dark tiles — load from CDN
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png', {
        subdomains: 'abcd',
        maxZoom: 6,
      }).addTo(map);

      mapRef.current = map;

      // ISS marker — purple glowing dot
      const icon = L.divIcon({
        className: '',
        html: '<div style="width:14px;height:14px;border-radius:50%;background:#a855f7;box-shadow:0 0 8px 4px rgba(168,85,247,0.7),0 0 20px 8px rgba(168,85,247,0.3);"></div>',
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });
      markerRef.current = L.marker([0, 0], { icon }).addTo(map);

      // Move to ISS position if we already have data
      if (issRef.current) {
        const { latitude, longitude } = issRef.current;
        markerRef.current.setLatLng([latitude, longitude]);
        map.setView([latitude, longitude], 2);
      }

      // Invalidate size repeatedly to ensure tiles fully load
      for (const delay of [100, 300, 600, 1000, 2000]) {
        setTimeout(() => {
          if (!destroyed && mapRef.current) {
            mapRef.current.invalidateSize();
          }
        }, delay);
      }
    }

    tryInitMap();

    return () => {
      destroyed = true;
      clearTimeout(retryTimer);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, []);

  // Update marker position when ISS data changes
  useEffect(() => {
    if (!issData || !mapRef.current || !markerRef.current) return;
    markerRef.current.setLatLng([issData.latitude, issData.longitude]);
    mapRef.current.panTo([issData.latitude, issData.longitude], {
      animate: true,
      duration: 1,
    });
  }, [issData]);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      border: '1px solid rgba(168,85,247,0.3)',
      borderRadius: 6,
      background: '#0a0e17',
      overflow: 'hidden',
    }}>
      {/* Stats row */}
      <div style={{ display: 'flex', gap: 24, padding: '12px 16px', borderBottom: '1px solid rgba(168,85,247,0.15)' }}>
        {issData ? (
          <>
            {[
              { label: 'LATITUDE', value: `${issData.latitude.toFixed(4)}°` },
              { label: 'LONGITUDE', value: `${issData.longitude.toFixed(4)}°` },
              { label: 'ALTITUDE', value: `${issData.altitude} km` },
              { label: 'VELOCITY', value: `${issData.velocity.toLocaleString()} km/h` },
            ].map((s) => (
              <div key={s.label} style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ color: 'rgba(168,85,247,0.6)', fontSize: 9, letterSpacing: 2, fontFamily: 'ui-monospace, monospace' }}>{s.label}</span>
                <span style={{ color: '#c4b5fd', fontSize: 13, fontFamily: 'ui-monospace, monospace' }}>{s.value}</span>
              </div>
            ))}
          </>
        ) : (
          <span style={{ color: '#a855f7', fontSize: 11, letterSpacing: 3, fontFamily: 'ui-monospace, monospace' }}>ACQUIRING SIGNAL...</span>
        )}
      </div>

      {/* Map container */}
      <div
        ref={mapContainerRef}
        style={{ width: '100%', height: 350, background: '#0a0e17' }}
      />
    </div>
  );
}
