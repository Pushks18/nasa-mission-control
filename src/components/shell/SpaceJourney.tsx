import { useEffect, useRef, useState, useCallback } from 'react';

// ── Star type for the hyperspace starfield canvas ──────────────────────────
interface Star {
  x: number;
  y: number;
  size: number;
  depth: number; // 0.2 to 1.0
  opacity: number;
}

// ── Era section data ────────────────────────────────────────────────────────
interface EraSection {
  id: string;
  title: string;
  subtitle: string;
  years: string;
  color: string;
  yOffset: number;
  events: { name: string; date: string; desc: string; stationId: string }[];
}

const ERAS: EraSection[] = [
  {
    id: 'space-race',
    title: 'SPACE RACE',
    subtitle: 'The race to orbit and beyond',
    years: '1957 — 1966',
    color: '#ef4444',
    yOffset: 600,
    events: [
      { name: 'Sputnik 1', date: 'Oct 1957', desc: 'First artificial satellite', stationId: 'timeline' },
      { name: 'Vostok 1', date: 'Apr 1961', desc: 'First human in space', stationId: 'timeline' },
      { name: 'Freedom 7', date: 'May 1961', desc: 'First American in space', stationId: 'missions' },
      { name: 'Gemini Program', date: '1961\u20131966', desc: 'Rendezvous and docking', stationId: 'missions' },
    ],
  },
  {
    id: 'apollo',
    title: 'APOLLO ERA',
    subtitle: 'One giant leap for mankind',
    years: '1968 — 1972',
    color: '#f59e0b',
    yOffset: 1600,
    events: [
      { name: 'Apollo 8', date: 'Dec 1968', desc: 'First humans to orbit the Moon', stationId: 'missions' },
      { name: 'Apollo 11', date: 'Jul 1969', desc: 'First moonwalk', stationId: 'missions' },
      { name: 'Apollo 13', date: 'Apr 1970', desc: '"Houston, we\'ve had a problem"', stationId: 'missions' },
      { name: 'Saturn V', date: '1967\u201373', desc: 'Most powerful rocket ever flown', stationId: 'vehicles' },
    ],
  },
  {
    id: 'shuttle',
    title: 'SHUTTLE ERA',
    subtitle: 'The world\'s first reusable spacecraft',
    years: '1981 — 2011',
    color: '#60a5fa',
    yOffset: 2600,
    events: [
      { name: 'Space Shuttle', date: '135 missions', desc: 'First reusable spacecraft', stationId: 'vehicles' },
      { name: 'Sally Ride', date: 'Jun 1983', desc: 'First American woman in space', stationId: 'crew' },
      { name: 'Hubble', date: 'Apr 1990', desc: 'Deployed by Discovery', stationId: 'gallery' },
    ],
  },
  {
    id: 'iss',
    title: 'ISS ERA',
    subtitle: 'Living and working in space',
    years: '1998 — PRESENT',
    color: '#a855f7',
    yOffset: 3600,
    events: [
      { name: 'ISS Live', date: 'Real-time', desc: 'Track the station now', stationId: 'live' },
      { name: '25+ Years Crewed', date: 'Since 2000', desc: 'Continuous presence', stationId: 'missions' },
      { name: '3,000+ Experiments', date: 'Ongoing', desc: 'Science in orbit', stationId: 'science' },
    ],
  },
  {
    id: 'artemis',
    title: 'ARTEMIS ERA',
    subtitle: 'Return to the Moon. On to Mars.',
    years: '2022 — FUTURE',
    color: '#4ade80',
    yOffset: 4600,
    events: [
      { name: 'Artemis II', date: 'Apr 2026', desc: 'First crew to lunar space since 1972 — completed', stationId: 'future' },
      { name: 'Mars Colony', date: '2040s', desc: 'Permanent settlement', stationId: 'future' },
      { name: 'Physics Lab', date: 'Interactive', desc: 'Simulate orbital mechanics', stationId: 'physics' },
    ],
  },
];

// ── Ambient nebula color stops ──────────────────────────────────────────────
const ERA_COLORS = [
  { at: 0.0, r: 0, g: 0, b: 0, a: 0 },
  { at: 0.15, r: 239, g: 68, b: 68, a: 0.06 },
  { at: 0.35, r: 245, g: 158, b: 11, a: 0.06 },
  { at: 0.55, r: 96, g: 165, b: 250, a: 0.06 },
  { at: 0.72, r: 168, g: 85, b: 247, a: 0.06 },
  { at: 0.88, r: 74, g: 222, b: 128, a: 0.06 },
];

// ── Floating parallax objects ───────────────────────────────────────────────
const FLOATING_OBJECTS = [
  { type: 'circle' as const, size: 80, x: 15, y: 800, color: 'rgba(96,165,250,0.08)' },
  { type: 'circle' as const, size: 120, x: 75, y: 2000, color: 'rgba(245,158,11,0.06)' },
  { type: 'ring' as const, size: 200, x: 80, y: 3200, color: 'rgba(168,85,247,0.08)' },
  { type: 'circle' as const, size: 60, x: 10, y: 4500, color: 'rgba(74,222,128,0.06)' },
  { type: 'circle' as const, size: 300, x: 50, y: 5500, color: 'rgba(239,68,68,0.04)' },
];

// ── Quick-launch station grid data ──────────────────────────────────────────
const STATIONS = [
  { id: 'missions', key: '1', label: 'MISSIONS', color: '#4ade80' },
  { id: 'crew', key: '2', label: 'CREW', color: '#f59e0b' },
  { id: 'vehicles', key: '3', label: 'VEHICLES', color: '#60a5fa' },
  { id: 'live', key: '4', label: 'LIVE', color: '#a855f7' },
  { id: 'physics', key: '5', label: 'PHYSICS', color: '#ef4444' },
  { id: 'future', key: '6', label: 'FUTURE', color: '#14b8a6' },
  { id: 'gallery', key: '7', label: 'GALLERY', color: '#ec4899' },
  { id: 'timeline', key: '8', label: 'TIMELINE', color: '#eab308' },
  { id: 'science', key: '9', label: 'SCIENCE', color: '#94a3b8' },
];

// ── Helpers ─────────────────────────────────────────────────────────────────
function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function getAmbientColor(progress: number): string {
  // Find the two surrounding color stops and interpolate
  let lower = ERA_COLORS[0];
  let upper = ERA_COLORS[ERA_COLORS.length - 1];
  for (let i = 0; i < ERA_COLORS.length - 1; i++) {
    if (progress >= ERA_COLORS[i].at && progress <= ERA_COLORS[i + 1].at) {
      lower = ERA_COLORS[i];
      upper = ERA_COLORS[i + 1];
      break;
    }
  }
  const range = upper.at - lower.at || 1;
  const t = (progress - lower.at) / range;
  const r = Math.round(lerp(lower.r, upper.r, t));
  const g = Math.round(lerp(lower.g, upper.g, t));
  const b = Math.round(lerp(lower.b, upper.b, t));
  const a = lerp(lower.a, upper.a, t);
  return `radial-gradient(ellipse at 50% 50%, rgba(${r},${g},${b},${a}) 0%, transparent 70%)`;
}

function navigateToStation(stationId: string) {
  // Dispatch the same custom event the navigation system listens for,
  // or click the matching button in the instrument panel.
  const btn = document.querySelector(
    `.instrument-panel [data-station="${stationId}"], [data-station="${stationId}"]`
  ) as HTMLElement | null;
  if (btn) {
    btn.click();
  } else {
    // Fallback: dispatch a custom event the navigation script can pick up
    window.dispatchEvent(new CustomEvent('navigate-station', { detail: stationId }));
  }
}

// ── Total scroll height ─────────────────────────────────────────────────────
const SCROLL_HEIGHT = 6200;

// ═════════════════════════════════════════════════════════════════════════════
// Component
// ═════════════════════════════════════════════════════════════════════════════
export default function SpaceJourney() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const lastScrollRef = useRef(0);
  const scrollSpeedRef = useRef(0);
  const animFrameRef = useRef(0);

  const [scrollY, setScrollY] = useState(0);
  const [viewportH, setViewportH] = useState(800);
  const [viewportW, setViewportW] = useState(1200);

  // ── Scroll handler ──────────────────────────────────────────────────────
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const top = el.scrollTop;
    setScrollY(top);
    scrollSpeedRef.current = Math.min(Math.abs(top - lastScrollRef.current) * 0.5, 50);
    lastScrollRef.current = top;
  }, []);

  // ── Canvas: hyperspace starfield ────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = container.clientWidth;
    let height = container.clientHeight;
    canvas.width = width;
    canvas.height = height;
    setViewportH(height);
    setViewportW(width);

    // Initialize 300 stars
    const stars: Star[] = [];
    for (let i = 0; i < 300; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 0.5 + Math.random() * 1.5,
        depth: 0.2 + Math.random() * 0.8,
        opacity: 0.15 + Math.random() * 0.55,
      });
    }
    starsRef.current = stars;

    function draw() {
      ctx!.clearRect(0, 0, width, height);

      const speed = scrollSpeedRef.current;
      // Decay scroll speed towards 0 smoothly
      scrollSpeedRef.current *= 0.92;

      for (const star of stars) {
        const streakLength = Math.max(1, speed * star.depth);
        const alpha = star.opacity;

        ctx!.beginPath();
        if (streakLength > 2) {
          // Draw streak line
          ctx!.moveTo(star.x, star.y);
          ctx!.lineTo(star.x, star.y - streakLength);
          ctx!.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
          ctx!.lineWidth = star.size;
          ctx!.stroke();
        } else {
          // Draw dot
          ctx!.arc(star.x, star.y, star.size, 0, Math.PI * 2);
          ctx!.fillStyle = `rgba(255, 255, 255, ${alpha})`;
          ctx!.fill();
        }

        // Drift downward (simulating forward movement through space)
        if (!reducedMotion) {
          star.y += star.depth * 0.5 + speed * star.depth * 0.1;
          if (star.y > height + 10) {
            star.y = -10;
            star.x = Math.random() * width;
          }
        }
      }

      animFrameRef.current = requestAnimationFrame(draw);
    }

    draw();

    function handleResize() {
      if (!canvas || !container) return;
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = width;
      canvas.height = height;
      setViewportH(height);
      setViewportW(width);
    }

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // ── Derived values ──────────────────────────────────────────────────────
  const isMobile = viewportW < 640;
  // Total scroll height: hero + eras + end CTA padding — scales with viewport
  const totalHeight = Math.max(SCROLL_HEIGHT, viewportH + 120 + ERAS.length * 1000 + 800);
  const maxScroll = totalHeight - viewportH;
  const progress = maxScroll > 0 ? scrollY / maxScroll : 0;
  const ambientBg = getAmbientColor(progress);

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      style={{
        width: '100%',
        height: '100%',
        overflowY: 'auto',
        overflowX: 'hidden',
        position: 'relative',
      }}
    >
      {/* Layer 1: Hyperspace starfield canvas */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 0,
          pointerEvents: 'none',
        }}
      />

      {/* Layer 2: Ambient nebula color overlay */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: ambientBg,
          pointerEvents: 'none',
          zIndex: 1,
          transition: 'background 0.5s',
        }}
      />

      {/* Scrollable content wrapper */}
      <div style={{ position: 'relative', zIndex: 2, height: totalHeight }}>

        {/* ── Hero section ────────────────────────────────────────────── */}
        <div
          style={{
            height: viewportH,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'flex-start',
            paddingTop: Math.max(48, viewportH * 0.18),
            position: 'relative',
            zIndex: 10,
            background: '#0a0e17',
          }}
        >
          <div
            style={{
              fontSize: isMobile ? 32 : 48,
              letterSpacing: isMobile ? 8 : 14,
              color: '#f59e0b',
              fontWeight: 'bold',
              fontFamily: 'ui-monospace, monospace',
            }}
          >
            N A S A
          </div>
          <div
            style={{
              fontSize: isMobile ? 11 : 16,
              letterSpacing: isMobile ? 4 : 8,
              color: '#e5e7eb',
              marginTop: 8,
              fontFamily: 'ui-monospace, monospace',
            }}
          >
            {isMobile ? 'MISSION CONTROL' : 'M I S S I O N \u00A0 C O N T R O L'}
          </div>
          <div style={{ fontSize: 14, color: '#f59e0b', marginTop: 20 }}>
            WELCOME, COMMANDER
          </div>
          <div style={{ fontSize: 12, color: '#6b7280', marginTop: 6 }}>
            Explore 65+ years of human spaceflight
          </div>

          {/* Quick-launch grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)',
              gap: 6,
              maxWidth: isMobile ? 280 : 380,
              width: '100%',
              marginTop: 20,
              padding: '0 16px',
            }}
          >
            {STATIONS.map((s) => (
              <button
                key={s.id}
                onClick={() => navigateToStation(s.id)}
                style={{
                  border: `1px solid ${s.color}33`,
                  borderRadius: 6,
                  padding: '6px 8px',
                  background: 'transparent',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontFamily: 'ui-monospace, monospace',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = `${s.color}11`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                <span style={{ color: s.color, fontSize: 12, fontWeight: 'bold' }}>
                  {s.key}
                </span>
                <span style={{ color: '#9ca3af', fontSize: 11, marginLeft: 4 }}>
                  {s.label}
                </span>
              </button>
            ))}
          </div>

          <div style={{ color: '#6b7280', fontSize: 11, marginTop: 12, letterSpacing: 2 }}>
            PRESS 1 – 9 TO NAVIGATE
          </div>

          {/* Scroll indicator */}
          <div
            className="space-journey-pulse"
            style={{
              position: 'absolute',
              bottom: 40,
              color: '#4b5563',
              fontSize: 11,
              letterSpacing: 3,
            }}
          >
            {'\u2193'} SCROLL TO JOURNEY THROUGH SPACE {'\u2193'}
          </div>
        </div>

        {/* ── Layer 3: Floating parallax objects ─────────────────────── */}
        {FLOATING_OBJECTS.map((obj, i) => {
          const parallaxY = obj.y - scrollY * 0.6;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${obj.x}%`,
                top: parallaxY,
                width: obj.size,
                height: obj.size,
                borderRadius: '50%',
                background: obj.type === 'ring' ? 'transparent' : obj.color,
                border: obj.type === 'ring' ? `1px solid ${obj.color}` : 'none',
                transform: 'translateX(-50%)',
                pointerEvents: 'none',
              }}
            />
          );
        })}

        {/* ── Layer 4: Era sections with 3D parallax ─────────────────── */}
        {ERAS.map((era, eraIdx) => {
          // Always position eras below the hero section, 1000px apart
          const dynamicYOffset = viewportH + 120 + eraIdx * 1000;

          const viewportCenter = scrollY + viewportH / 2;
          const distance = dynamicYOffset - viewportCenter;
          const normalizedDist = distance / viewportH;

          const scale = Math.max(0.5, 1 - Math.abs(normalizedDist) * 0.3);
          const opacity = Math.max(0, 1 - Math.abs(normalizedDist) * 0.85);
          const translateZ = normalizedDist * -80;

          if (opacity <= 0) return null;

          return (
            <div
              key={era.id}
              style={{
                position: 'absolute',
                top: dynamicYOffset,
                left: '50%',
                transform: `translateX(-50%) scale(${scale}) perspective(1000px) translateZ(${translateZ}px)`,
                opacity,
                width: '90%',
                maxWidth: 700,
                pointerEvents: opacity > 0.3 ? 'auto' : 'none',
              }}
            >
              {/* Era header */}
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <div
                  style={{
                    color: era.color,
                    fontSize: 11,
                    letterSpacing: 4,
                    opacity: 0.7,
                  }}
                >
                  {era.years}
                </div>
                <div
                  style={{
                    color: era.color,
                    fontSize: isMobile ? 20 : 32,
                    letterSpacing: isMobile ? 4 : 10,
                    fontWeight: 'bold',
                    fontFamily: 'ui-monospace, monospace',
                  }}
                >
                  {era.title}
                </div>
                <div style={{ color: '#6b7280', fontSize: 13, marginTop: 4 }}>
                  {era.subtitle}
                </div>
              </div>

              {/* Event cards grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                  gap: 10,
                }}
              >
                {era.events.map((event, j) => (
                  <div
                    key={j}
                    onClick={() => navigateToStation(event.stationId)}
                    style={{
                      border: `1px solid ${era.color}55`,
                      borderRadius: 8,
                      padding: 14,
                      background: 'rgba(10,14,23,0.92)',
                      cursor: 'pointer',
                      transition: 'background 0.2s, border-color 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = `${era.color}18`;
                      e.currentTarget.style.borderColor = `${era.color}99`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(10,14,23,0.92)';
                      e.currentTarget.style.borderColor = `${era.color}55`;
                    }}
                  >
                    <div
                      style={{
                        color: era.color,
                        fontSize: 14,
                        fontWeight: 'bold',
                        fontFamily: 'ui-monospace, monospace',
                      }}
                    >
                      {event.name}
                    </div>
                    <div style={{ color: '#6b7280', fontSize: 11 }}>{event.date}</div>
                    <div style={{ color: '#9ca3af', fontSize: 12, marginTop: 6 }}>
                      {event.desc}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {/* ── Layer 5: End CTA ───────────────────────────────────────── */}
        <div
          style={{
            position: 'absolute',
            top: viewportH + 120 + ERAS.length * 1000,
            width: '100%',
            textAlign: 'center',
            padding: '40px 0',
          }}
        >
          <div style={{ color: '#6b7280', fontSize: 11, letterSpacing: 4 }}>
            END OF TIMELINE
          </div>
          <div
            style={{
              color: '#f59e0b',
              fontSize: 20,
              letterSpacing: 6,
              marginTop: 12,
            }}
          >
            {'\u201C'}For all mankind{'\u201D'}
          </div>
          <div style={{ color: '#4b5563', fontSize: 11, marginTop: 4 }}>
            {'\u2014'} NASA, est. 1958
          </div>
        </div>
      </div>
    </div>
  );
}
