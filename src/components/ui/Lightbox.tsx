// Lightbox.tsx — Full-screen image viewer overlay
import { useEffect } from 'react';

interface LightboxProps {
  src: string;
  alt: string;
  onClose: () => void;
}

export default function Lightbox({ src, alt, onClose }: LightboxProps) {
  // Close on Escape key
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      {/* Close button */}
      <button
        className="absolute top-4 right-4 text-xs tracking-[3px] px-3 py-1.5 transition-colors"
        style={{
          color: '#ec4899',
          border: '1px solid rgba(236,72,153,0.4)',
          backgroundColor: 'rgba(0,0,0,0.6)',
        }}
        onClick={(e) => { e.stopPropagation(); onClose(); }}
      >
        ✕ CLOSE
      </button>

      {/* Image container — stop click propagation so clicking image doesn't close */}
      <div
        className="relative max-w-[90vw] max-h-[90vh] flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={src}
          alt={alt}
          className="max-w-full max-h-[90vh] object-contain"
          style={{ border: '1px solid rgba(236,72,153,0.2)' }}
        />
        {alt && (
          <div
            className="absolute bottom-0 left-0 right-0 px-3 py-2 text-[10px] tracking-wider truncate"
            style={{
              background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)',
              color: 'rgba(236,72,153,0.8)',
            }}
          >
            {alt}
          </div>
        )}
      </div>
    </div>
  );
}
