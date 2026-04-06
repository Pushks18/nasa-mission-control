// navigation.ts — Station switching logic for NASA Mission Control

export type StationId =
  | 'missions'
  | 'crew'
  | 'vehicles'
  | 'live'
  | 'physics'
  | 'future'
  | 'gallery'
  | 'timeline'
  | 'science';

// F1–F9 mapped to station IDs
const fKeyMap: Record<string, StationId> = {
  F1: 'missions',
  F2: 'crew',
  F3: 'vehicles',
  F4: 'live',
  F5: 'physics',
  F6: 'future',
  F7: 'gallery',
  F8: 'timeline',
  F9: 'science',
};

// Number keys 1–9 mapped to station IDs (Mac-friendly alternative)
const numKeyMap: Record<string, StationId> = {
  '1': 'missions',
  '2': 'crew',
  '3': 'vehicles',
  '4': 'live',
  '5': 'physics',
  '6': 'future',
  '7': 'gallery',
  '8': 'timeline',
  '9': 'science',
};

// These stations get a custom event instead of an HTML fetch
const EVENT_STATIONS = new Set<StationId>(['live', 'gallery', 'physics']);

// Response cache — keyed by station id
const cache = new Map<StationId, string>();

let currentStation: StationId | null = null;

// ─── DOM helpers ─────────────────────────────────────────────────────────────

function getWelcome(): HTMLElement | null {
  return document.getElementById('welcome-content');
}

function getStationContent(): HTMLElement | null {
  return document.getElementById('station-content');
}

function getPanelButtons(id: StationId): NodeListOf<Element> {
  return document.querySelectorAll(`[data-station="${id}"]`);
}

function getAllPanelButtons(): NodeListOf<Element> {
  return document.querySelectorAll('[data-station]');
}

// ─── Core actions ─────────────────────────────────────────────────────────────

export function deactivateStation(): void {
  // Remove active class from all panel buttons
  getAllPanelButtons().forEach((btn) => btn.classList.remove('panel-active'));

  // Show welcome, hide station content
  const welcome = getWelcome();
  const content = getStationContent();
  if (welcome) welcome.classList.remove('hidden');
  if (content) {
    content.classList.add('hidden');
    content.innerHTML = '';
  }

  // Hide special containers (use opacity-based hiding to preserve dimensions)
  const liveContainer = document.getElementById('live-station-container');
  if (liveContainer) { liveContainer.classList.add('station-overlay-hidden'); liveContainer.classList.remove('station-overlay-visible'); }
  const galleryContainer = document.getElementById('gallery-station-container');
  if (galleryContainer) { galleryContainer.classList.add('station-overlay-hidden'); galleryContainer.classList.remove('station-overlay-visible'); }
  const physicsContainer = document.getElementById('physics-station-container');
  if (physicsContainer) { physicsContainer.classList.add('station-overlay-hidden'); physicsContainer.classList.remove('station-overlay-visible'); }

  currentStation = null;
}

export async function activateStation(id: StationId): Promise<void> {
  // If same station is clicked again, deactivate (toggle off)
  if (currentStation === id) {
    deactivateStation();
    return;
  }

  currentStation = id;

  // Update panel-active class on all matching [data-station] buttons
  getAllPanelButtons().forEach((btn) => btn.classList.remove('panel-active'));
  getPanelButtons(id).forEach((btn) => btn.classList.add('panel-active'));

  // Hide welcome, show station content with loading text
  const welcome = getWelcome();
  const content = getStationContent();
  if (welcome) welcome.classList.add('hidden');
  if (content) {
    content.classList.remove('hidden');
    content.innerHTML = `
      <div class="flex items-center justify-center h-full text-hud-green text-xs tracking-[3px] opacity-60 animate-pulse">
        LOADING STATION DATA…
      </div>
    `;
  }

  // For live/gallery/physics stations, show/hide their dedicated containers
  // Use opacity-based hiding (not display:none) so Leaflet/Three.js keep their dimensions
  const liveContainer = document.getElementById('live-station-container');
  if (liveContainer) {
    liveContainer.classList.toggle('station-overlay-hidden', id !== 'live');
    liveContainer.classList.toggle('station-overlay-visible', id === 'live');
  }
  const galleryContainer = document.getElementById('gallery-station-container');
  if (galleryContainer) {
    galleryContainer.classList.toggle('station-overlay-hidden', id !== 'gallery');
    galleryContainer.classList.toggle('station-overlay-visible', id === 'gallery');
  }
  const physicsContainer = document.getElementById('physics-station-container');
  if (physicsContainer) {
    physicsContainer.classList.toggle('station-overlay-hidden', id !== 'physics');
    physicsContainer.classList.toggle('station-overlay-visible', id === 'physics');
  }

  if (EVENT_STATIONS.has(id)) {
    // Clear loading text since container handles its own display
    if (content) content.innerHTML = '';
    window.dispatchEvent(new CustomEvent('station-change', { detail: { id } }));
    return;
  }

  // Serve from cache if available
  if (cache.has(id)) {
    if (content) content.innerHTML = cache.get(id)!;
    return;
  }

  // Fetch station HTML
  try {
    const res = await fetch(`/stations/${id}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    cache.set(id, html);
    // Only inject if this station is still active (user didn't switch away)
    if (currentStation === id && content) {
      content.innerHTML = html;
    }
  } catch (err) {
    if (currentStation === id && content) {
      content.innerHTML = `
        <div class="flex flex-col items-center justify-center h-full gap-3 text-hud-red opacity-70">
          <div class="text-xs tracking-[3px]">STATION UNAVAILABLE</div>
          <div class="text-[10px] tracking-wider opacity-60">${String(err)}</div>
        </div>
      `;
    }
  }
}

// ─── Detail overlay ───────────────────────────────────────────────────────────

function showDetail(html: string) {
  let overlay = document.getElementById('detail-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'detail-overlay';
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:150;background:rgba(0,0,0,0.8);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:40px;';

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay!.classList.add('hidden');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') overlay?.classList.add('hidden');
    });

    document.body.appendChild(overlay);
  }

  overlay.innerHTML = `
    <div style="max-width:700px;width:100%;max-height:80vh;overflow-y:auto;background:#0f1219;border:1px solid rgba(74,222,128,0.2);border-radius:8px;padding:24px;color:#e5e7eb;font-family:ui-monospace,monospace;">
      <button onclick="this.closest('#detail-overlay').classList.add('hidden')" style="float:right;background:none;border:1px solid rgba(255,255,255,0.2);color:#999;padding:4px 10px;border-radius:4px;cursor:pointer;font-family:monospace;">ESC</button>
      ${html}
    </div>
  `;
  overlay.classList.remove('hidden');
}

// ─── Init ─────────────────────────────────────────────────────────────────────

export function initNavigation(): void {
  // Click handlers on all [data-station] elements
  document.querySelectorAll<HTMLElement>('[data-station]').forEach((el) => {
    el.addEventListener('click', () => {
      const id = el.dataset.station as StationId;
      if (id) activateStation(id);
    });
  });

  // Event delegation for card detail overlays
  document.addEventListener('click', (e) => {
    const card = (e.target as HTMLElement).closest('[data-detail]');
    if (!card) return;
    const detailHtml = card.getAttribute('data-detail');
    if (detailHtml) showDetail(detailHtml);
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e: KeyboardEvent) => {
    // F1–F9 → activate station
    if (e.key in fKeyMap) {
      e.preventDefault();
      activateStation(fKeyMap[e.key]);
      return;
    }

    // Number keys 1–9 → activate station (only when not typing in an input/textarea)
    if (e.key in numKeyMap && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const active = document.activeElement;
      const isTyping =
        active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement ||
        (active instanceof HTMLElement && active.isContentEditable);
      if (!isTyping) {
        e.preventDefault();
        activateStation(numKeyMap[e.key]);
        return;
      }
    }

    // CMD+K / Ctrl+K → toggle command palette
    if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      window.dispatchEvent(new CustomEvent('toggle-command-palette'));
      return;
    }

    // Escape → deactivate current station
    if (e.key === 'Escape') {
      deactivateStation();
    }
  });
}
