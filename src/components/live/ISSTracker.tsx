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
    let observer: MutationObserver | null = null;

    async function initMap() {
      const L = (await import('leaflet')).default;

      if (destroyed || !mapRef.current) return;

      // Wait until the map container is actually visible (has dimensions)
      // The parent #live-station-container starts as display:none (hidden class)
      const container = mapRef.current;
      if (container.clientWidth === 0 || container.clientHeight === 0) {
        // Watch for the container becoming visible
        const liveContainer = document.getElementById('live-station-container');
        if (liveContainer) {
          observer = new MutationObserver(() => {
            if (container.clientWidth > 0 && container.clientHeight > 0) {
              observer?.disconnect();
              observer = null;
              initMap(); // retry
            }
          });
          observer.observe(liveContainer, { attributes: true, attributeFilter: ['class'] });
        }
        return;
      }

      // Init map once
      if (!mapInstanceRef.current) {
        const map = L.map(container, {
          zoomControl: false,
          attributionControl: false,
          scrollWheelZoom: false,
          dragging: false,
          touchZoom: false,
          doubleClickZoom: false,
          boxZoom: false,
          keyboard: false,
        }).setView([0, 0], 2);

        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 6,
        }).addTo(map);

        // Apply dark filter to tile pane for dark theme
        const tilePane = map.getPane('tilePane');
        if (tilePane) {
          tilePane.style.filter = 'invert(1) hue-rotate(180deg) brightness(0.6) contrast(1.2) saturate(0.3)';
        }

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

        // Force Leaflet to recalculate size multiple times to ensure tiles load
        setTimeout(() => map.invalidateSize(), 100);
        setTimeout(() => map.invalidateSize(), 500);
        setTimeout(() => map.invalidateSize(), 1000);

        // Also invalidate whenever the live container becomes visible
        const liveContainer = document.getElementById('live-station-container');
        if (liveContainer) {
          const visObserver = new MutationObserver(() => {
            if (liveContainer.classList.contains('station-overlay-visible')) {
              setTimeout(() => map.invalidateSize(), 50);
              setTimeout(() => map.invalidateSize(), 300);
            }
          });
          visObserver.observe(liveContainer, { attributes: true, attributeFilter: ['class'] });
        }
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
      observer?.disconnect();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
    };
  }, []);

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
        border: '1px solid rgba(168,85,247,0.3)',
        borderRadius: 6,
        background: 'rgba(0,0,0,0.4)',
      }}>
        <div style={{ color: '#c084fc', fontSize: 12, letterSpacing: '3px' }}>ISS DATA UNAVAILABLE</div>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      border: '1px solid rgba(168,85,247,0.3)',
      borderRadius: 6,
      background: 'rgba(0,0,0,0.4)',
      overflow: 'hidden',
      height: '100%',
    }}>
      {/* Stats row */}
      <div style={{ display: 'flex', gap: 16, padding: '12px 16px 4px', flexShrink: 0 }}>
        {issData ? (
          <>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ color: 'rgba(168,85,247,0.6)', fontSize: 9, letterSpacing: '2px' }}>LATITUDE</span>
              <span style={{ color: '#d8b4fe', fontSize: 12, letterSpacing: '0.05em', fontFamily: 'monospace' }}>
                {issData.latitude.toFixed(4)}°
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ color: 'rgba(168,85,247,0.6)', fontSize: 9, letterSpacing: '2px' }}>LONGITUDE</span>
              <span style={{ color: '#d8b4fe', fontSize: 12, letterSpacing: '0.05em', fontFamily: 'monospace' }}>
                {issData.longitude.toFixed(4)}°
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ color: 'rgba(168,85,247,0.6)', fontSize: 9, letterSpacing: '2px' }}>ALTITUDE</span>
              <span style={{ color: '#d8b4fe', fontSize: 12, letterSpacing: '0.05em', fontFamily: 'monospace' }}>{issData.altitude} km</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ color: 'rgba(168,85,247,0.6)', fontSize: 9, letterSpacing: '2px' }}>VELOCITY</span>
              <span style={{ color: '#d8b4fe', fontSize: 12, letterSpacing: '0.05em', fontFamily: 'monospace' }}>
                {issData.velocity.toLocaleString()} km/h
              </span>
            </div>
          </>
        ) : (
          <div style={{ color: '#c084fc', fontSize: 10, letterSpacing: '3px' }}>ACQUIRING SIGNAL…</div>
        )}
      </div>

      {/* Map */}
      <div ref={mapRef} style={{ flex: 1, minHeight: '180px', width: '100%', height: '300px' }} />
    </div>
  );
}
