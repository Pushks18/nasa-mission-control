// TarsMessage.tsx — Individual message bubble with typewriter effect
import { useEffect, useState, useRef } from 'react';

interface TarsMessageProps {
  sender: 'user' | 'tars';
  text: string;
  animate?: boolean;
}

export default function TarsMessage({ sender, text, animate = false }: TarsMessageProps) {
  const [displayed, setDisplayed] = useState(animate && sender === 'tars' ? '' : text);
  const [done, setDone] = useState(!animate || sender !== 'tars');
  const indexRef = useRef(0);

  useEffect(() => {
    if (!animate || sender !== 'tars') return;
    indexRef.current = 0;
    setDisplayed('');
    setDone(false);

    const interval = setInterval(() => {
      indexRef.current += 1;
      setDisplayed(text.slice(0, indexRef.current));
      if (indexRef.current >= text.length) {
        clearInterval(interval);
        setDone(true);
      }
    }, 30);

    return () => clearInterval(interval);
  }, [text, animate, sender]);

  if (sender === 'user') {
    return (
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' }}>
        <div
          style={{
            maxWidth: '78%',
            padding: '8px 12px',
            borderRadius: '4px 4px 0 4px',
            backgroundColor: 'rgba(245, 158, 11, 0.08)',
            border: '1px solid rgba(245, 158, 11, 0.25)',
            color: '#e2e8f0',
            fontSize: '12px',
            letterSpacing: '0.05em',
            lineHeight: '1.6',
            fontFamily: 'inherit',
          }}
        >
          {text}
        </div>
      </div>
    );
  }

  // TARS message
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '10px' }}>
      {/* Mini TARS monolith icon */}
      <div
        style={{
          width: '14px',
          height: '18px',
          backgroundColor: 'rgba(17, 24, 39, 0.95)',
          border: '1px solid rgba(245, 158, 11, 0.4)',
          borderRadius: '2px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          marginTop: '2px',
        }}
      >
        <div
          style={{
            width: '6px',
            height: '2px',
            backgroundColor: '#f59e0b',
            boxShadow: '0 0 4px rgba(245,158,11,0.8)',
          }}
        />
      </div>

      <div
        style={{
          maxWidth: '84%',
          padding: '8px 12px',
          borderRadius: '0 4px 4px 4px',
          backgroundColor: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.07)',
          color: '#9ca3af',
          fontSize: '12px',
          letterSpacing: '0.03em',
          lineHeight: '1.65',
          fontFamily: 'inherit',
        }}
      >
        {displayed}
        {!done && (
          <span
            style={{
              display: 'inline-block',
              width: '8px',
              color: '#f59e0b',
              animation: 'tars-cursor-blink 0.7s step-end infinite',
            }}
          >
            ▋
          </span>
        )}
      </div>

      <style>{`
        @keyframes tars-cursor-blink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}
