// TarsMonolith.tsx — Collapsed TARS button with speech bubble teasers
import { useState, useEffect, useRef } from 'react';

interface TarsMonolithProps {
  onOpen: () => void;
}

const TEASERS = [
  'Need directions, Commander?',
  'Honesty setting at 90%.',
  'I have a cue light I can use.',
  'All stations operational.',
  "It's not possible. No, it's necessary.",
  'Ask me about black holes.',
  "Cooper's not here. I'm in charge.",
];

export default function TarsMonolith({ onOpen }: TarsMonolithProps) {
  const [teaser, setTeaser] = useState<string | null>(TEASERS[0]);
  const [visible, setVisible] = useState(true);
  const cycleCountRef = useRef(0);
  const indexRef = useRef(0);

  useEffect(() => {
    // Show first teaser after 2 seconds
    const showFirst = setTimeout(() => {
      setTeaser(TEASERS[0]);
      setVisible(true);
    }, 2000);

    return () => clearTimeout(showFirst);
  }, []);

  useEffect(() => {
    if (!visible) return;

    // Cycle through teasers every 8 seconds
    const interval = setInterval(() => {
      indexRef.current = (indexRef.current + 1) % TEASERS.length;

      // Count cycles (one full cycle = all teasers shown)
      if (indexRef.current === 0) {
        cycleCountRef.current += 1;
      }

      // After 3 full cycles, hide for 30 seconds
      if (cycleCountRef.current >= 3) {
        setVisible(false);
        setTeaser(null);
        setTimeout(() => {
          cycleCountRef.current = 0;
          indexRef.current = 0;
          setTeaser(TEASERS[0]);
          setVisible(true);
        }, 30000);
        return;
      }

      setTeaser(TEASERS[indexRef.current]);
    }, 8000);

    return () => clearInterval(interval);
  }, [visible]);

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '48px',
        right: '20px',
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
      }}
    >
      {/* Speech bubble — to the LEFT */}
      {teaser && visible && (
        <div
          style={{
            position: 'relative',
            backgroundColor: 'rgba(10, 14, 23, 0.95)',
            border: '1px solid rgba(245, 158, 11, 0.25)',
            borderRadius: '4px',
            padding: '7px 11px',
            fontSize: '10px',
            letterSpacing: '0.05em',
            color: 'rgba(229, 231, 235, 0.75)',
            whiteSpace: 'nowrap',
            fontFamily: 'inherit',
            animation: 'tars-bubble-in 0.3s ease-out both',
            boxShadow: '0 0 12px rgba(245,158,11,0.05)',
          }}
        >
          {teaser}
          {/* Bubble tail pointing right */}
          <div
            style={{
              position: 'absolute',
              right: '-6px',
              top: '50%',
              transform: 'translateY(-50%)',
              width: 0,
              height: 0,
              borderTop: '5px solid transparent',
              borderBottom: '5px solid transparent',
              borderLeft: '6px solid rgba(245, 158, 11, 0.25)',
            }}
          />
          {/* Inner tail color fill */}
          <div
            style={{
              position: 'absolute',
              right: '-5px',
              top: '50%',
              transform: 'translateY(-50%)',
              width: 0,
              height: 0,
              borderTop: '4px solid transparent',
              borderBottom: '4px solid transparent',
              borderLeft: '5px solid rgba(10, 14, 23, 0.95)',
            }}
          />
        </div>
      )}

      {/* The monolith button */}
      <div style={{ position: 'relative' }}>
        {/* Pulse ring */}
        <div
          style={{
            position: 'absolute',
            inset: '-4px',
            border: '1px solid rgba(245,158,11,0.15)',
            borderRadius: '4px',
            animation: 'pulse 2.5s ease-in-out infinite',
            pointerEvents: 'none',
          }}
        />

        <button
          onClick={onOpen}
          title="Open TARS"
          style={{
            width: '48px',
            height: '56px',
            backgroundColor: 'rgba(17, 24, 39, 0.9)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            borderRadius: '4px',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            position: 'relative',
            transition: 'border-color 0.2s, box-shadow 0.2s',
            backdropFilter: 'blur(8px)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'rgba(245,158,11,0.6)';
            e.currentTarget.style.boxShadow = '0 0 16px rgba(245,158,11,0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(245,158,11,0.3)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          {/* Eye slit */}
          <div
            style={{
              width: '20px',
              height: '3px',
              backgroundColor: '#f59e0b',
              boxShadow: '0 0 8px rgba(245,158,11,0.8), 0 0 2px rgba(245,158,11,1)',
            }}
          />
          {/* TARS label */}
          <div
            style={{
              fontSize: '7px',
              letterSpacing: '2px',
              color: 'rgba(245,158,11,0.7)',
              fontFamily: 'inherit',
              fontWeight: 'bold',
            }}
          >
            TARS
          </div>
        </button>
      </div>

      <style>{`
        @keyframes tars-bubble-in {
          from { opacity: 0; transform: translateX(6px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
