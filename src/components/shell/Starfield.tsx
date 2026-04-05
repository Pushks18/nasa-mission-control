import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  color: string;
  layerIndex: number;
}

const STAR_COLORS = [
  '#ffffff',
  '#aaaaff',
  '#ffaaaa',
  '#aaffff',
  '#ffffaa',
];

const LAYERS = [
  { parallaxStrength: 5, speedMult: 0.5, sizeMult: 0.6, opacityMult: 0.5 },  // far
  { parallaxStrength: 15, speedMult: 1.0, sizeMult: 1.0, opacityMult: 0.8 }, // mid
  { parallaxStrength: 30, speedMult: 1.5, sizeMult: 1.5, opacityMult: 1.0 }, // near
];

function createStar(width: number, height: number): Star {
  const layerIndex = Math.floor(Math.random() * LAYERS.length);
  const layer = LAYERS[layerIndex];
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    size: (0.5 + Math.random() * 2.0) * layer.sizeMult,
    speed: (0.02 + Math.random() * 0.15) * layer.speedMult,
    opacity: (0.2 + Math.random() * 0.6) * layer.opacityMult,
    color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
    layerIndex,
  };
}

export default function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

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

    // Track mouse position normalized to -1..1 from center
    function handleMouseMove(e: MouseEvent) {
      mouseRef.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      };
    }

    window.addEventListener('mousemove', handleMouseMove);

    function draw() {
      ctx!.clearRect(0, 0, width, height);

      for (const star of stars) {
        const layer = LAYERS[star.layerIndex];

        // Apply parallax offset based on mouse position and layer depth
        const px = star.x + mouseRef.current.x * layer.parallaxStrength;
        const py = star.y + mouseRef.current.y * layer.parallaxStrength;

        // Glow effect — larger transparent circle behind the star
        const glowRadius = star.size * 3;
        // Parse hex color to rgb components
        const hex = star.color.replace('#', '');
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);

        const glowGradient = ctx!.createRadialGradient(px, py, 0, px, py, glowRadius);
        glowGradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${star.opacity * 0.35})`);
        glowGradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        ctx!.beginPath();
        ctx!.arc(px, py, glowRadius, 0, Math.PI * 2);
        ctx!.fillStyle = glowGradient;
        ctx!.fill();

        // Star core
        ctx!.beginPath();
        ctx!.arc(px, py, star.size, 0, Math.PI * 2);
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
      window.removeEventListener('mousemove', handleMouseMove);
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
