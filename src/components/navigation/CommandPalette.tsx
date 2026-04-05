// CommandPalette.tsx — CMD+K search overlay (React island)
import { useEffect, useRef, useState } from 'react';

interface SearchItem {
  id: string;
  station: string;
  type: string;
  title: string;
  subtitle: string;
}

const ITEMS: SearchItem[] = [
  { id: '1', station: 'missions',  type: 'Station', title: 'Missions',  subtitle: 'Mercury → Artemis · 92 missions archived' },
  { id: '2', station: 'crew',      type: 'Station', title: 'Crew',      subtitle: '360+ astronauts · Profiles & missions' },
  { id: '3', station: 'vehicles',  type: 'Station', title: 'Vehicles',  subtitle: 'Saturn V, Shuttle · Blueprints & specs' },
  { id: '4', station: 'live',      type: 'Station', title: 'Live Data', subtitle: 'ISS Tracker · Launch schedule' },
  { id: '5', station: 'physics',   type: 'Station', title: 'Physics',   subtitle: 'E=mc² & beyond · Equations & visuals' },
  { id: '6', station: 'future',    type: 'Station', title: 'Future',    subtitle: 'Artemis, Mars · What\'s next' },
  { id: '7', station: 'gallery',   type: 'Station', title: 'Gallery',   subtitle: 'Hubble, JWST · Space art & photos' },
  { id: '8', station: 'timeline',  type: 'Station', title: 'Timeline',  subtitle: '1957 → 2026 · Space history' },
  { id: '9', station: 'science',   type: 'Station', title: 'Science',   subtitle: 'Discoveries · Research & data' },
];

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filter items by query
  const filtered = ITEMS.filter((item) => {
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q)
    );
  });

  // Clamp selectedIndex when filtered list shrinks
  const safeIndex = Math.min(selectedIndex, Math.max(0, filtered.length - 1));

  function openPalette() {
    setOpen(true);
    setQuery('');
    setSelectedIndex(0);
  }

  function closePalette() {
    setOpen(false);
    setQuery('');
    setSelectedIndex(0);
  }

  function selectItem(item: SearchItem) {
    closePalette();
    // Trigger click on the matching [data-station] element
    const el = document.querySelector<HTMLElement>(`[data-station="${item.station}"]`);
    if (el) el.click();
  }

  // Listen for CMD+K keydown and custom toggle event
  useEffect(() => {
    function onKeydown(e: KeyboardEvent) {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
        if (!open) {
          setQuery('');
          setSelectedIndex(0);
        }
      }
    }

    function onToggle() {
      setOpen((prev) => {
        if (!prev) {
          setQuery('');
          setSelectedIndex(0);
        }
        return !prev;
      });
    }

    document.addEventListener('keydown', onKeydown);
    window.addEventListener('toggle-command-palette', onToggle);
    return () => {
      document.removeEventListener('keydown', onKeydown);
      window.removeEventListener('toggle-command-palette', onToggle);
    };
  }, [open]);

  // Focus input when opened
  useEffect(() => {
    if (open) {
      // Small delay to ensure render is complete
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  // Arrow navigation, Enter to select, Escape to close
  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[safeIndex]) selectItem(filtered[safeIndex]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]"
      style={{ backdropFilter: 'blur(4px)', backgroundColor: 'rgba(0,0,0,0.6)' }}
      onMouseDown={(e) => {
        // Close when clicking the backdrop (not the inner box)
        if (e.target === e.currentTarget) closePalette();
      }}
    >
      <div
        className="w-full max-w-xl mx-4 rounded-sm overflow-hidden"
        style={{
          border: '1px solid rgba(74, 222, 128, 0.3)',
          backgroundColor: 'rgba(0, 0, 0, 0.92)',
          boxShadow: '0 0 40px rgba(74, 222, 128, 0.08), 0 25px 50px rgba(0,0,0,0.8)',
        }}
      >
        {/* Search input row */}
        <div
          className="flex items-center gap-3 px-4 py-3"
          style={{ borderBottom: '1px solid rgba(74, 222, 128, 0.15)' }}
        >
          <span className="text-xs tracking-widest opacity-40" style={{ color: '#4ade80' }}>
            ⌘K
          </span>
          <input
            ref={inputRef}
            type="text"
            placeholder="Search stations…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={onKeyDown}
            className="flex-1 bg-transparent outline-none text-sm tracking-wider"
            style={{
              color: '#e2e8f0',
              caretColor: '#4ade80',
              fontFamily: 'inherit',
            }}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-[10px] tracking-widest opacity-40 hover:opacity-70 transition-opacity"
              style={{ color: '#4ade80' }}
            >
              CLEAR
            </button>
          )}
          <button
            onClick={closePalette}
            className="text-[10px] tracking-widest opacity-40 hover:opacity-70 transition-opacity"
            style={{ color: '#4ade80' }}
          >
            ESC
          </button>
        </div>

        {/* Results list */}
        <div className="max-h-72 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs tracking-[3px] opacity-30" style={{ color: '#4ade80' }}>
              NO STATIONS FOUND
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={item.id}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => selectItem(item)}
                  className="w-full text-left px-4 py-3 flex items-center gap-4 transition-colors duration-100"
                  style={{
                    backgroundColor: isSelected ? 'rgba(74, 222, 128, 0.08)' : 'transparent',
                    borderLeft: isSelected ? '2px solid rgba(74, 222, 128, 0.6)' : '2px solid transparent',
                  }}
                >
                  {/* Type badge */}
                  <span
                    className="text-[8px] tracking-[2px] px-1.5 py-0.5 rounded-sm shrink-0"
                    style={{
                      color: isSelected ? '#4ade80' : 'rgba(74, 222, 128, 0.5)',
                      border: `1px solid ${isSelected ? 'rgba(74, 222, 128, 0.4)' : 'rgba(74, 222, 128, 0.15)'}`,
                    }}
                  >
                    {item.type.toUpperCase()}
                  </span>

                  {/* Text */}
                  <div className="flex-1 min-w-0">
                    <div
                      className="text-xs tracking-wider font-bold truncate"
                      style={{ color: isSelected ? '#e2e8f0' : 'rgba(226, 232, 240, 0.7)' }}
                    >
                      {item.title}
                    </div>
                    <div
                      className="text-[10px] tracking-wider truncate mt-0.5"
                      style={{ color: isSelected ? 'rgba(74, 222, 128, 0.7)' : 'rgba(74, 222, 128, 0.35)' }}
                    >
                      {item.subtitle}
                    </div>
                  </div>

                  {/* Enter hint on selected */}
                  {isSelected && (
                    <span className="text-[9px] tracking-widest shrink-0 opacity-40" style={{ color: '#4ade80' }}>
                      ENTER
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div
          className="px-4 py-2 flex items-center gap-4 text-[9px] tracking-[2px] opacity-30"
          style={{ borderTop: '1px solid rgba(74, 222, 128, 0.1)', color: '#4ade80' }}
        >
          <span>↑↓ NAVIGATE</span>
          <span>↵ SELECT</span>
          <span>ESC CLOSE</span>
        </div>
      </div>
    </div>
  );
}
