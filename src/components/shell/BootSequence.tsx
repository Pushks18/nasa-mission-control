import { useState, useEffect, useRef } from 'react';

const BOOT_LINES = [
  { text: 'INITIALIZING MISSION CONTROL...', delay: 0 },
  { text: 'CONNECTING TO DEEP SPACE NETWORK...', delay: 1000 },
  { text: 'LOADING TELEMETRY FEEDS.......... OK', delay: 2000 },
  { text: 'SYNCING ORBITAL DATA............ OK', delay: 2800 },
  { text: 'ISS TRACKER..................... ONLINE', delay: 3400 },
  { text: 'LAUNCH SYSTEMS.................. NOMINAL', delay: 4000 },
  { text: 'ALL STATIONS.................... GREEN', delay: 4600 },
];

const CHAR_INTERVAL = 30; // ms per character

export default function BootSequence() {
  const [phase, setPhase] = useState<'boot' | 'title' | 'done'>('boot');
  const [visibleLines, setVisibleLines] = useState<string[]>([]);
  const [typingLine, setTypingLine] = useState('');
  const [showTitle, setShowTitle] = useState(false);
  const [showSubtitle, setShowSubtitle] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const intervalsRef = useRef<number[]>([]);
  const timeoutsRef = useRef<number[]>([]);

  useEffect(() => {
    // Skip if already booted this session
    if (sessionStorage.getItem('boot-complete')) {
      setPhase('done');
      return;
    }

    // Type each boot line character by character
    BOOT_LINES.forEach((line) => {
      const t = window.setTimeout(() => {
        let charIndex = 0;
        const typeInterval = window.setInterval(() => {
          charIndex++;
          setTypingLine(line.text.slice(0, charIndex));
          if (charIndex >= line.text.length) {
            window.clearInterval(typeInterval);
            setVisibleLines((prev) => [...prev, line.text]);
            setTypingLine('');
          }
        }, CHAR_INTERVAL);
        intervalsRef.current.push(typeInterval);
      }, line.delay);
      timeoutsRef.current.push(t);
    });

    // After boot lines complete, transition to title phase
    const t1 = window.setTimeout(() => {
      setPhase('title');
      setShowTitle(true);
    }, 5500);

    const t2 = window.setTimeout(() => setShowSubtitle(true), 6500);

    const t3 = window.setTimeout(() => setShowPrompt(true), 7500);

    // Fade out after full sequence
    const t4 = window.setTimeout(() => {
      setFadeOut(true);
      const t5 = window.setTimeout(() => {
        setPhase('done');
        sessionStorage.setItem('boot-complete', 'true');
      }, 1000);
      timeoutsRef.current.push(t5);
    }, 8500);

    timeoutsRef.current.push(t1, t2, t3, t4);

    // Cleanup on unmount
    return () => {
      intervalsRef.current.forEach((id) => window.clearInterval(id));
      timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: '#000',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
        opacity: fadeOut ? 0 : 1,
        transition: 'opacity 1s ease',
      }}
    >
      {/* Boot log text in top-left corner */}
      {phase === 'boot' && (
        <div style={{ padding: 40, fontSize: 14, color: '#4ade80' }}>
          {visibleLines.map((line, i) => (
            <div key={i} style={{ marginBottom: 4, opacity: 0.7 }}>
              {line}
            </div>
          ))}
          {typingLine && (
            <div>
              {typingLine}
              <span className="boot-cursor">&#9611;</span>
            </div>
          )}
          {!typingLine && visibleLines.length < BOOT_LINES.length && (
            <div>
              <span className="boot-cursor">&#9611;</span>
            </div>
          )}
        </div>
      )}

      {/* Centered title reveal */}
      {phase === 'title' && (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {showTitle && (
            <>
              <div className="boot-fade-in" style={{ fontSize: 48, letterSpacing: 16, color: '#f59e0b', fontWeight: 'bold' }}>
                N A S A
              </div>
              <div
                className="boot-fade-in-delayed"
                style={{ fontSize: 18, letterSpacing: 8, color: '#e5e7eb', marginTop: 8 }}
              >
                M I S S I O N &nbsp; C O N T R O L
              </div>
            </>
          )}
          {showSubtitle && (
            <>
              <div className="boot-fade-in" style={{ fontSize: 14, color: '#f59e0b', marginTop: 32 }}>
                WELCOME, COMMANDER
              </div>
              <div
                className="boot-fade-in-delayed"
                style={{ fontSize: 12, color: '#6b7280', marginTop: 8 }}
              >
                Explore 65+ years of human spaceflight
              </div>
            </>
          )}
          {showPrompt && (
            <div
              className="boot-fade-in"
              style={{ fontSize: 11, color: '#4ade80', marginTop: 24, opacity: 0.6, letterSpacing: 2 }}
            >
              SELECT A STATION TO BEGIN
              <span className="boot-cursor" style={{ marginLeft: 4 }}>&#9611;</span>
            </div>
          )}

          {/* Creator credit */}
          <div
            style={{
              position: 'absolute',
              bottom: 24,
              fontSize: 10,
              letterSpacing: 3,
              color: '#374151',
              fontFamily: 'ui-monospace, monospace',
            }}
          >
            CREATED BY PUSHKARAJ BARADKAR
          </div>
        </div>
      )}

      {/* Inline styles for animations */}
      <style>{`
        .boot-cursor {
          animation: bootBlink 1s step-end infinite;
        }
        @keyframes bootBlink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        .boot-fade-in {
          animation: bootFadeIn 0.8s ease both;
        }
        .boot-fade-in-delayed {
          animation: bootFadeIn 0.8s ease 0.4s both;
        }
        @keyframes bootFadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
