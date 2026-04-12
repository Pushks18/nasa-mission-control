// GalleryStation.tsx — NASA APOD + Mars Rover photo gallery (React island)
import { useEffect, useState } from 'react';
import Lightbox from '../ui/Lightbox';

interface ApodData {
  title: string;
  url: string;
  hdurl?: string;
  explanation: string;
  date: string;
  media_type: string;
}

interface RoverPhoto {
  id: number;
  img_src: string;
  earth_date: string;
  sol: number;
  camera: string;
  rover: string;
}

interface LightboxState {
  src: string;
  alt: string;
}

interface CuratedImage {
  src: string;
  caption: string;
}

interface CuratedCollection {
  title: string;
  images: CuratedImage[];
}

const CURATED_COLLECTIONS: CuratedCollection[] = [
  {
    title: "ARTEMIS II — APRIL 2026",
    images: [
      { src: "/images/artemis2/art002e009288.jpg", caption: "Artemis II crew — Wiseman, Glover, Koch, Hansen" },
      { src: "/images/artemis2/art002e009301.jpg", caption: "Orion spacecraft near the Moon" },
      { src: "/images/artemis2/art002e009302.jpg", caption: "Lunar flyby — first crewed lunar space since 1972" },
      { src: "/images/artemis2/art002e009573.jpg", caption: "Earth from lunar distance" },
      { src: "/images/artemis2/art002e015231.jpg", caption: "Splashdown and recovery, April 10 2026" },
      { src: "/images/artemis2/jsc2026e020490.jpg", caption: "Crew portrait — JSC 2026" },
    ]
  },
  {
    title: "APOLLO MISSIONS",
    images: [
      { src: "https://images-assets.nasa.gov/image/as11-40-5874/as11-40-5874~thumb.jpg", caption: "Buzz Aldrin on the Moon" },
      { src: "https://images-assets.nasa.gov/image/as11-40-5903/as11-40-5903~thumb.jpg", caption: "Apollo 11 bootprint" },
      { src: "https://images-assets.nasa.gov/image/as17-134-20382/as17-134-20382~thumb.jpg", caption: "Blue Marble - Earth from Apollo 17" },
      { src: "https://images-assets.nasa.gov/image/as08-14-2383/as08-14-2383~thumb.jpg", caption: "Earthrise - Apollo 8" },
    ]
  },
  {
    title: "SPACE SHUTTLE",
    images: [
      { src: "https://images-assets.nasa.gov/image/jsc2011e067589/jsc2011e067589~medium.jpg", caption: "STS-135 Final Launch" },
      { src: "https://images-assets.nasa.gov/image/sts066-129-005/sts066-129-005~medium.jpg", caption: "Shuttle in Orbit" },
    ]
  },
  {
    title: "INTERNATIONAL SPACE STATION",
    images: [
      { src: "https://images-assets.nasa.gov/image/iss040e090540/iss040e090540~thumb.jpg", caption: "ISS over Earth" },
      { src: "https://images-assets.nasa.gov/image/iss042e099123/iss042e099123~medium.jpg", caption: "Cupola View" },
    ]
  },
  {
    title: "JAMES WEBB SPACE TELESCOPE",
    images: [
      { src: "https://images-assets.nasa.gov/image/PIA23122/PIA23122~thumb.jpg", caption: "JWST Mirror" },
    ]
  }
];

export default function GalleryStation() {
  const [apod, setApod] = useState<ApodData | null>(null);
  const [rovers, setRovers] = useState<RoverPhoto[]>([]);
  const [apodError, setApodError] = useState(false);
  const [roverError, setRoverError] = useState(false);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  useEffect(() => {
    // Fetch APOD
    fetch('/api/apod')
      .then((r) => r.json())
      .then((data) => {
        if (data.error) { setApodError(true); return; }
        setApod(data);
      })
      .catch(() => setApodError(true));

    // Fetch Rover photos
    fetch('/api/rover')
      .then((r) => r.json())
      .then((data) => {
        if (!Array.isArray(data)) { setRoverError(true); return; }
        setRovers(data);
      })
      .catch(() => setRoverError(true));
  }, []);

  function openLightbox(src: string, alt: string) {
    setLightbox({ src, alt });
  }

  function closeLightbox() {
    setLightbox(null);
  }

  return (
    <div className="h-full flex flex-col gap-4 overflow-y-auto pr-1" style={{ color: '#e2e8f0' }}>

      {/* Station header */}
      <div
        className="shrink-0 px-4 py-3"
        style={{ borderBottom: '1px solid rgba(236,72,153,0.3)', backgroundColor: 'rgba(236,72,153,0.05)' }}
      >
        <div className="flex items-center gap-3">
          <span className="text-[10px] tracking-[3px]" style={{ color: 'rgba(236,72,153,0.5)' }}>
            STATION 07
          </span>
          <span className="text-[10px]" style={{ color: 'rgba(236,72,153,0.3)' }}>—</span>
          <span className="text-sm font-bold tracking-[4px]" style={{ color: '#ec4899' }}>
            GALLERY
          </span>
          <span className="text-[10px]" style={{ color: 'rgba(236,72,153,0.3)' }}>—</span>
          <span className="text-[10px] tracking-widest" style={{ color: 'rgba(236,72,153,0.5)' }}>
            THE ART OF SPACE
          </span>
        </div>
      </div>

      {/* ── APOD Section ─────────────────────────────────────────────────── */}
      <section className="shrink-0 px-4">
        <div className="text-[9px] tracking-[3px] mb-3" style={{ color: 'rgba(236,72,153,0.6)' }}>
          ASTRONOMY PICTURE OF THE DAY
        </div>

        {apodError && (
          <div className="text-xs tracking-wider opacity-50 py-8 text-center" style={{ color: '#ec4899' }}>
            APOD DATA UNAVAILABLE
          </div>
        )}

        {!apod && !apodError && (
          <div className="text-xs tracking-[3px] opacity-40 animate-pulse py-8 text-center" style={{ color: '#ec4899' }}>
            LOADING…
          </div>
        )}

        {apod && apod.media_type === 'image' && (
          <div
            className="relative overflow-hidden cursor-pointer group"
            style={{ border: '1px solid rgba(236,72,153,0.2)' }}
            onClick={() => openLightbox(apod.hdurl || apod.url, apod.title)}
          >
            <img
              src={apod.url}
              alt={apod.title}
              className="w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              style={{ maxHeight: '320px' }}
            />
            {/* Gradient overlay */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 50%)' }}
            />
            {/* Metadata overlay */}
            <div className="absolute bottom-0 left-0 right-0 px-4 py-3">
              <div className="text-sm font-bold tracking-wider truncate" style={{ color: '#f9a8d4' }}>
                {apod.title}
              </div>
              <div className="text-[10px] tracking-widest mt-1" style={{ color: 'rgba(249,168,212,0.6)' }}>
                {apod.date} · CLICK TO EXPAND
              </div>
            </div>
            {/* Hover border glow */}
            <div
              className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ boxShadow: 'inset 0 0 20px rgba(236,72,153,0.1)', border: '1px solid rgba(236,72,153,0.5)' }}
            />
          </div>
        )}

        {apod && apod.media_type === 'video' && (
          <div className="text-xs tracking-wider opacity-60 py-4 text-center" style={{ color: '#ec4899' }}>
            TODAY'S APOD IS A VIDEO — <span className="underline">
              <a href={apod.url} target="_blank" rel="noopener noreferrer">{apod.title}</a>
            </span>
          </div>
        )}

        {apod && (
          <div
            className="mt-3 text-[10px] tracking-wide leading-relaxed opacity-60 line-clamp-3"
            style={{ color: 'rgba(249,168,212,0.7)' }}
          >
            {apod.explanation}
          </div>
        )}
      </section>

      {/* Divider */}
      <div className="shrink-0 mx-4" style={{ borderTop: '1px solid rgba(236,72,153,0.15)' }} />

      {/* ── Curated Collections Section ─────────────────────────────────────── */}
      <section className="shrink-0 px-4">
        <div className="text-[9px] tracking-[3px] mb-4" style={{ color: 'rgba(236,72,153,0.6)' }}>
          CURATED COLLECTIONS
        </div>
        <div className="flex flex-col gap-6">
          {CURATED_COLLECTIONS.map((collection) => (
            <div key={collection.title}>
              <div className="text-[10px] tracking-[2px] mb-2 font-bold" style={{ color: 'rgba(249,168,212,0.8)' }}>
                {collection.title}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {collection.images.map((image) => (
                  <div
                    key={image.src}
                    className="relative overflow-hidden cursor-pointer group"
                    style={{ border: '1px solid rgba(236,72,153,0.15)', aspectRatio: '1' }}
                    onClick={() => openLightbox(image.src, image.caption)}
                  >
                    <img
                      src={image.src}
                      alt={image.caption}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {/* Overlay on hover */}
                    <div
                      className="absolute inset-0 flex flex-col justify-end px-2 py-2 opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 60%)' }}
                    >
                      <div className="text-[8px] tracking-wider leading-tight" style={{ color: '#f9a8d4' }}>
                        {image.caption}
                      </div>
                    </div>
                    {/* Hover border */}
                    <div
                      className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ border: '1px solid rgba(236,72,153,0.5)' }}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Divider */}
      <div className="shrink-0 mx-4" style={{ borderTop: '1px solid rgba(236,72,153,0.15)' }} />

      {/* ── Mars Rover Section ──────────────────────────────────────────────── */}
      <section className="px-4 pb-6">
        <div className="text-[9px] tracking-[3px] mb-3" style={{ color: 'rgba(236,72,153,0.6)' }}>
          PERSEVERANCE ROVER — LATEST PHOTOS
        </div>

        {roverError && (
          <div className="text-xs tracking-wider opacity-50 py-8 text-center" style={{ color: '#ec4899' }}>
            ROVER DATA UNAVAILABLE
          </div>
        )}

        {!roverError && rovers.length === 0 && (
          <div className="text-xs tracking-[3px] opacity-40 animate-pulse py-8 text-center" style={{ color: '#ec4899' }}>
            LOADING…
          </div>
        )}

        {rovers.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            {rovers.map((photo) => (
              <div
                key={photo.id}
                className="relative overflow-hidden cursor-pointer group"
                style={{ border: '1px solid rgba(236,72,153,0.15)', aspectRatio: '1' }}
                onClick={() => openLightbox(photo.img_src, `${photo.camera} · SOL ${photo.sol}`)}
              >
                <img
                  src={photo.img_src}
                  alt={`${photo.camera} on ${photo.earth_date}`}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                {/* Overlay on hover */}
                <div
                  className="absolute inset-0 flex flex-col justify-end px-2 py-2 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 60%)' }}
                >
                  <div className="text-[9px] tracking-wider truncate" style={{ color: '#f9a8d4' }}>
                    {photo.camera}
                  </div>
                  <div className="text-[8px] tracking-widest" style={{ color: 'rgba(249,168,212,0.5)' }}>
                    SOL {photo.sol}
                  </div>
                </div>
                {/* Hover border */}
                <div
                  className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ border: '1px solid rgba(236,72,153,0.5)' }}
                />
              </div>
            ))}
          </div>
        )}

        {rovers.length > 0 && (
          <div className="mt-3 text-[9px] tracking-[2px] opacity-40" style={{ color: '#ec4899' }}>
            {rovers[0]?.rover} · EARTH DATE {rovers[0]?.earth_date} · SOL {rovers[0]?.sol}
          </div>
        )}
      </section>

      {/* Lightbox */}
      {lightbox && (
        <Lightbox src={lightbox.src} alt={lightbox.alt} onClose={closeLightbox} />
      )}
    </div>
  );
}
