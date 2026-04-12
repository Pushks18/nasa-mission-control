// TarsChat.tsx — Expanded TARS chat window
import { useState, useEffect, useRef } from 'react';
import { matchResponse } from './tars-responses';
import TarsMessage from './TarsMessage';
import TarsSettings from './TarsSettings';

interface Message {
  id: number;
  sender: 'user' | 'tars';
  text: string;
  animate: boolean;
}

interface TarsChatProps {
  onClose: () => void;
}

const QUICK_ACTIONS = [
  { label: 'Missions', message: 'show missions', variant: 'amber' as const },
  { label: 'Physics Lab', message: 'physics lab', variant: 'amber' as const },
  { label: 'ISS Tracker', message: 'where is ISS', variant: 'cyan' as const },
  { label: 'Artemis II', message: 'artemis 2', variant: 'cyan' as const },
  { label: 'Black Holes', message: 'black hole', variant: 'amber' as const },
  { label: 'Who is TARS?', message: 'who are you', variant: 'cyan' as const },
];

const INITIAL_MESSAGE: Message = {
  id: 0,
  sender: 'tars',
  text: 'Mission Control online. All systems nominal. What\'s your mission, Commander?',
  animate: true,
};

let messageIdCounter = 1;

export default function TarsChat({ onClose }: TarsChatProps) {
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [honesty, setHonesty] = useState<number>(() => {
    if (typeof window === 'undefined') return 90;
    return Number(localStorage.getItem('tars-honesty') ?? 90);
  });
  const [humor, setHumor] = useState<number>(() => {
    if (typeof window === 'undefined') return 75;
    return Number(localStorage.getItem('tars-humor') ?? 75);
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Persist settings
  useEffect(() => {
    localStorage.setItem('tars-honesty', String(honesty));
  }, [honesty]);

  useEffect(() => {
    localStorage.setItem('tars-humor', String(humor));
  }, [humor]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input on open
  useEffect(() => {
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);

  function sendMessage(text: string) {
    if (!text.trim()) return;

    const userMsg: Message = {
      id: messageIdCounter++,
      sender: 'user',
      text: text.trim(),
      animate: false,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    // Get TARS response
    const result = matchResponse(text.trim(), honesty, humor);

    setTimeout(() => {
      const tarsMsg: Message = {
        id: messageIdCounter++,
        sender: 'tars',
        text: result.text,
        animate: true,
      };
      setMessages((prev) => [...prev, tarsMsg]);

      // Trigger station navigation after message appears
      if (result.stationId) {
        setTimeout(() => {
          const btn = document.querySelector(
            `[data-station="${result.stationId}"]`
          ) as HTMLElement;
          btn?.click();
        }, 800);
      }
    }, 350);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      sendMessage(input);
    }
    if (e.key === 'Escape') {
      onClose();
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '48px',
        right: '20px',
        left: 'max(20px, calc(100vw - 400px))',
        zIndex: 50,
        width: 'auto',
        maxWidth: '380px',
        backgroundColor: 'rgba(10, 14, 23, 0.97)',
        border: '1px solid rgba(245, 158, 11, 0.25)',
        borderRadius: '4px',
        boxShadow: '0 0 40px rgba(245,158,11,0.08), 0 25px 50px rgba(0,0,0,0.8)',
        fontFamily: 'inherit',
        animation: 'tars-chat-in 0.2s ease-out both',
      }}
    >
      <style>{`
        @keyframes tars-chat-in {
          from { opacity: 0; transform: translateY(8px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '10px 14px',
          borderBottom: '1px solid rgba(245,158,11,0.15)',
          backgroundColor: 'rgba(0,0,0,0.3)',
        }}
      >
        {/* Mini monolith */}
        <div
          style={{
            width: '16px',
            height: '20px',
            backgroundColor: 'rgba(17,24,39,0.95)',
            border: '1px solid rgba(245,158,11,0.5)',
            borderRadius: '2px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: '7px',
              height: '2px',
              backgroundColor: '#f59e0b',
              boxShadow: '0 0 6px rgba(245,158,11,0.9)',
            }}
          />
        </div>

        {/* Labels */}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '11px', letterSpacing: '3px', color: '#f59e0b', fontWeight: 'bold' }}>
            TARS
          </div>
          <div style={{ fontSize: '8px', letterSpacing: '2px', color: 'rgba(156,163,175,0.5)', marginTop: '1px' }}>
            ENDURANCE UNIT // MISSION CONTROL
          </div>
        </div>

        {/* Settings gear */}
        <button
          onClick={() => setShowSettings((s) => !s)}
          title="Settings"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: showSettings ? '#f59e0b' : 'rgba(156,163,175,0.4)',
            fontSize: '14px',
            padding: '2px 4px',
            lineHeight: 1,
            transition: 'color 0.15s',
          }}
        >
          ⚙
        </button>

        {/* Close */}
        <button
          onClick={onClose}
          title="Close"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'rgba(156,163,175,0.4)',
            fontSize: '14px',
            padding: '2px 4px',
            lineHeight: 1,
            transition: 'color 0.15s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#ef4444')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(156,163,175,0.4)')}
        >
          ✕
        </button>
      </div>

      {/* ── Settings panel (collapsible) ────────────────────────────────────── */}
      {showSettings && (
        <TarsSettings
          honesty={honesty}
          humor={humor}
          onHonestyChange={setHonesty}
          onHumorChange={setHumor}
        />
      )}

      {/* ── Messages area ───────────────────────────────────────────────────── */}
      <div
        style={{
          height: '300px',
          overflowY: 'auto',
          padding: '14px',
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(245,158,11,0.2) transparent',
        }}
      >
        {messages.map((msg) => (
          <TarsMessage
            key={msg.id}
            sender={msg.sender}
            text={msg.text}
            animate={msg.animate}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* ── Quick actions ────────────────────────────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '5px',
          padding: '8px 14px',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          backgroundColor: 'rgba(0,0,0,0.2)',
        }}
      >
        {QUICK_ACTIONS.map((action) => (
          <button
            key={action.label}
            onClick={() => sendMessage(action.message)}
            style={{
              padding: '3px 8px',
              fontSize: '9px',
              letterSpacing: '1px',
              borderRadius: '12px',
              cursor: 'pointer',
              fontFamily: 'inherit',
              backgroundColor: 'transparent',
              border: `1px solid ${
                action.variant === 'amber'
                  ? 'rgba(245,158,11,0.3)'
                  : 'rgba(6,182,212,0.3)'
              }`,
              color:
                action.variant === 'amber'
                  ? 'rgba(245,158,11,0.7)'
                  : 'rgba(6,182,212,0.7)',
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => {
              const btn = e.currentTarget;
              if (action.variant === 'amber') {
                btn.style.backgroundColor = 'rgba(245,158,11,0.1)';
                btn.style.color = '#f59e0b';
              } else {
                btn.style.backgroundColor = 'rgba(6,182,212,0.1)';
                btn.style.color = '#06b6d4';
              }
            }}
            onMouseLeave={(e) => {
              const btn = e.currentTarget;
              btn.style.backgroundColor = 'transparent';
              btn.style.color =
                action.variant === 'amber'
                  ? 'rgba(245,158,11,0.7)'
                  : 'rgba(6,182,212,0.7)';
            }}
          >
            {action.label}
          </button>
        ))}
      </div>

      {/* ── Input bar ────────────────────────────────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '10px 14px',
        }}
      >
        <input
          ref={inputRef}
          type="text"
          placeholder="Transmit message…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#e2e8f0',
            fontSize: '12px',
            letterSpacing: '0.05em',
            caretColor: '#f59e0b',
            fontFamily: 'inherit',
          }}
        />
        <button
          onClick={() => sendMessage(input)}
          disabled={!input.trim()}
          style={{
            padding: '4px 10px',
            fontSize: '9px',
            letterSpacing: '2px',
            backgroundColor:
              input.trim()
                ? 'rgba(245,158,11,0.15)'
                : 'rgba(245,158,11,0.04)',
            border: `1px solid ${
              input.trim()
                ? 'rgba(245,158,11,0.5)'
                : 'rgba(245,158,11,0.15)'
            }`,
            color: input.trim() ? '#f59e0b' : 'rgba(245,158,11,0.3)',
            borderRadius: '2px',
            cursor: input.trim() ? 'pointer' : 'not-allowed',
            fontFamily: 'inherit',
            transition: 'all 0.15s',
          }}
        >
          SEND
        </button>
      </div>
    </div>
  );
}
