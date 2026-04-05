import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  color: string;
}

const STAR_COLORS = [
  '#ffffff',
  '#aaaaff',
  '#ffaaaa',
  '#aaffff',
  '#ffffaa',
];

function createStar(width: number, height: number): Star {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    size: 0.5 + Math.random() * 2.0,
    speed: 0.02 + Math.random() * 0.15,
    opacity: 0.2 + Math.random() * 0.6,
    color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
  };
}

export default function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const stars: Star[] = Array.from({ length: 150 }, () => createStar(width, height));

    let animFrameId: number;

    function draw() {
      ctx!.clearRect(0, 0, width, height);

      for (const star of stars) {
        // Glow effect — larger transparent circle behind the star
        const glowRadius = star.size * 3;
        // Parse hex color to rgb components
        const hex = star.color.replace('#', '');
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);

        const glowGradient = ctx!.createRadialGradient(star.x, star.y, 0, star.x, star.y, glowRadius);
        glowGradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${star.opacity * 0.35})`);
        glowGradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        ctx!.beginPath();
        ctx!.arc(star.x, star.y, glowRadius, 0, Math.PI * 2);
        ctx!.fillStyle = glowGradient;
        ctx!.fill();

        // Star core
        ctx!.beginPath();
        ctx!.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(${r}, ${g}, ${b}, ${star.opacity})`;
        ctx!.fill();

        // Drift left if motion is allowed
        if (!reducedMotion) {
          star.x -= star.speed;
          if (star.x + star.size < 0) {
            star.x = width + star.size;
            star.y = Math.random() * height;
          }
        }
      }

      animFrameId = requestAnimationFrame(draw);
    }

    draw();

    function handleResize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas!.width = width;
      canvas!.height = height;
    }

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}
