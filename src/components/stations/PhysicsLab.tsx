// PhysicsLab.tsx — Interactive Physics Lab with 5 simulators (React island)
import { useState, useRef, useEffect, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Sphere, Line, Sparkles } from '@react-three/drei';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import * as THREE from 'three';
import BlackHoleShader from '../interactive/BlackHoleShader';

// ─── Types ────────────────────────────────────────────────────────────────────

type SimId = 'orbital' | 'rocket' | 'blackhole' | 'transfer' | 'emc2';

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (v: number) => void;
}

interface ReadoutProps {
  label: string;
  value: string;
  unit?: string;
}

// ─── Shared UI ────────────────────────────────────────────────────────────────

function Slider({ label, value, min, max, step, unit, onChange }: SliderProps) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
        <span style={{ color: '#9ca3af' }}>{label}</span>
        <span style={{ color: '#f87171', fontWeight: 'bold' }}>
          {value.toFixed(step < 1 ? (step < 0.01 ? 3 : 1) : 0)} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ width: '100%', accentColor: '#ef4444' }}
      />
    </div>
  );
}

function Readout({ label, value, unit }: ReadoutProps) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid rgba(239,68,68,0.1)', fontSize: 12 }}>
      <span style={{ color: '#6b7280' }}>{label}</span>
      <span style={{ color: '#fca5a5' }}>{value} {unit || ''}</span>
    </div>
  );
}

function EquationRef({ latex, description }: { latex: string; description: string }) {
  const html = katex.renderToString(latex, { throwOnError: false, displayMode: true });
  return (
    <div style={{ borderTop: '1px solid rgba(239,68,68,0.2)', paddingTop: 12, marginTop: 16 }}>
      <div dangerouslySetInnerHTML={{ __html: html }} />
      <p style={{ color: '#6b7280', fontSize: 10, textAlign: 'center', marginTop: 4 }}>{description}</p>
    </div>
  );
}

// ─── Canvas wrapper with error boundary ────────────────────────────────────────

function Scene3D({ children }: { children: ReactNode }) {
  return (
    <div style={{ height: 300, background: '#050810', borderRadius: 6, overflow: 'hidden', border: '1px solid rgba(239,68,68,0.15)' }}>
      <Canvas frameloop="demand" camera={{ position: [0, 2, 5], fov: 50 }} gl={{ antialias: true }}>
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} intensity={0.8} />
        {children}
        <OrbitControls autoRotate autoRotateSpeed={0.5} enableZoom enablePan={false} />
      </Canvas>
    </div>
  );
}

// ─── Simulator 1: Orbital Mechanics ──────────────────────────────────────────

function OrbitalControls() {
  const [altitude, setAltitude] = useState(420);
  const [planetMass, setPlanetMass] = useState(1.0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const G = 6.674e-11;
  const earthMass = 5.972e24;
  const earthRadius = 6371;
  const M = planetMass * earthMass;
  const r = (earthRadius + altitude) * 1000;
  const period = 2 * Math.PI * Math.sqrt(r ** 3 / (G * M));
  const velocity = Math.sqrt(G * M / r) / 1000;

  // 2D canvas
  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    const W = cvs.width;
    const H = cvs.height;
    const cx = W / 2;
    const cy = H / 2;

    let animId: number;
    let angle = 0;

    const draw = () => {
      ctx.fillStyle = '#050810';
      ctx.fillRect(0, 0, W, H);

      // Grid
      ctx.strokeStyle = 'rgba(239,68,68,0.06)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i < W; i += 30) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, H); ctx.stroke(); }
      for (let i = 0; i < H; i += 30) { ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(W, i); ctx.stroke(); }

      const scale = Math.min(W, H) / (2 * (earthRadius + 42000));
      const planetR = earthRadius * scale;
      const orbitR = (earthRadius + altitude) * scale;

      // Planet
      const grad = ctx.createRadialGradient(cx, cy, planetR * 0.2, cx, cy, planetR);
      grad.addColorStop(0, '#2dd4bf');
      grad.addColorStop(1, '#1e3a5f');
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(planetR, 8), 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Orbit
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(orbitR, 12), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(239,68,68,0.4)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Satellite
      const sx = cx + Math.cos(angle) * orbitR;
      const sy = cy + Math.sin(angle) * orbitR;
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Labels
      ctx.fillStyle = '#9ca3af';
      ctx.font = '10px monospace';
      ctx.fillText(`Alt: ${altitude} km`, 8, 16);
      ctx.fillText(`v = ${velocity.toFixed(2)} km/s`, 8, 30);

      angle += 0.02 * (90 / Math.max(period / 60, 1));
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animId);
  }, [altitude, planetMass, velocity, period]);

  return {
    controls: (
      <>
        <Slider label="Orbital Altitude" value={altitude} min={200} max={40000} step={10} unit="km" onChange={setAltitude} />
        <Slider label="Planet Mass" value={planetMass} min={0.1} max={10} step={0.1} unit="M⊕" onChange={setPlanetMass} />
        <div style={{ marginTop: 12 }}>
          <Readout label="Orbital Period" value={period < 3600 ? `${(period / 60).toFixed(1)} min` : `${(period / 3600).toFixed(2)} hrs`} />
          <Readout label="Orbital Velocity" value={velocity.toFixed(2)} unit="km/s" />
          <Readout label="Orbit Radius" value={((earthRadius + altitude)).toFixed(0)} unit="km" />
        </div>
      </>
    ),
    canvas: <canvas ref={canvasRef} width={500} height={300} style={{ width: '100%', height: '100%', borderRadius: 6, border: '1px solid rgba(239,68,68,0.15)' }} />,
    scene: (
      <Scene3D>
        <OrbitalScene3D altitude={altitude} planetMass={planetMass} />
      </Scene3D>
    ),
    equation: <EquationRef latex="T^2 = \\frac{4\\pi^2}{GM} a^3" description="Kepler's Third Law — Orbital period squared is proportional to semi-major axis cubed" />,
  };
}

function OrbitalScene3D({ altitude, planetMass }: { altitude: number; planetMass: number }) {
  const satRef = useRef<THREE.Mesh>(null);
  const { invalidate } = useThree();
  const earthRadius = 6371;
  const scale = 1 / earthRadius;
  const orbitR = (earthRadius + altitude) * scale;
  const angleRef = useRef(0);

  useEffect(() => { invalidate(); }, [altitude, planetMass, invalidate]);

  useFrame((_, delta) => {
    angleRef.current += delta * 0.5;
    if (satRef.current) {
      satRef.current.position.x = Math.cos(angleRef.current) * orbitR;
      satRef.current.position.z = Math.sin(angleRef.current) * orbitR;
    }
    invalidate();
  });

  // Orbit ring points
  const points: [number, number, number][] = [];
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    points.push([Math.cos(a) * orbitR, 0, Math.sin(a) * orbitR]);
  }

  return (
    <>
      <Sphere args={[1, 32, 32]}>
        <meshStandardMaterial color="#1e6091" roughness={0.8} />
      </Sphere>
      <Line points={points} color="#ef4444" lineWidth={1} transparent opacity={0.4} />
      <mesh ref={satRef} position={[orbitR, 0, 0]}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2} />
      </mesh>
    </>
  );
}

// ─── Simulator 2: Rocket Equation ────────────────────────────────────────────

function RocketControls() {
  const [exhaustVelocity, setExhaustVelocity] = useState(4.4);
  const [propellantFraction, setPropellantFraction] = useState(85);
  const [totalMass, setTotalMass] = useState(2970);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const m0 = totalMass;
  const mf = totalMass * (1 - propellantFraction / 100);
  const deltaV = exhaustVelocity * Math.log(m0 / mf);

  const milestones = [
    { name: 'LEO', dv: 9.4 },
    { name: 'Moon', dv: 15.9 },
    { name: 'Mars', dv: 20 },
    { name: 'Solar Escape', dv: 42 },
  ];
  const canReach = milestones.filter((m) => deltaV >= m.dv).map((m) => m.name);

  const particlesRef = useRef<{ x: number; y: number; life: number; vy: number }[]>([]);
  const displayedPropRef = useRef(propellantFraction);

  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    const W = cvs.width;
    const H = cvs.height;
    const particles = particlesRef.current;

    let animId: number;

    const draw = () => {
      // Lerp displayed propellant toward target
      displayedPropRef.current += (propellantFraction - displayedPropRef.current) * 0.08;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#050810';
      ctx.fillRect(0, 0, W, H);

      // Grid
      ctx.strokeStyle = 'rgba(239,68,68,0.06)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i < W; i += 30) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, H); ctx.stroke(); }
      for (let i = 0; i < H; i += 30) { ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(W, i); ctx.stroke(); }

      // Rocket body
      const rx = 80;
      const rw = 40;
      const rh = 160;
      const ry = H / 2 - rh / 2;
      const nozzleX = rx + rw / 2;
      const nozzleY = ry + rh;

      // Body
      ctx.fillStyle = '#374151';
      ctx.fillRect(rx, ry + 30, rw, rh - 30);
      // Nose cone
      ctx.beginPath();
      ctx.moveTo(rx, ry + 30);
      ctx.lineTo(rx + rw / 2, ry);
      ctx.lineTo(rx + rw, ry + 30);
      ctx.closePath();
      ctx.fillStyle = '#ef4444';
      ctx.fill();

      // Propellant section (smooth animated level)
      const propH = (rh - 30) * (displayedPropRef.current / 100);
      ctx.fillStyle = 'rgba(249,115,22,0.6)';
      ctx.fillRect(rx + 2, ry + 30 + (rh - 30 - propH), rw - 4, propH);

      // Exhaust particles
      if (Math.random() > 0.5) {
        particles.push({
          x: nozzleX + (Math.random() - 0.5) * 10,
          y: nozzleY,
          life: 1.0,
          vy: 2 + Math.random() * 3,
        });
      }
      if (Math.random() > 0.6) {
        particles.push({
          x: nozzleX + (Math.random() - 0.5) * 14,
          y: nozzleY,
          life: 1.0,
          vy: 1.5 + Math.random() * 2.5,
        });
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.y += p.vy;
        p.x += (Math.random() - 0.5) * 0.8;
        p.life -= 0.02;
        if (p.life <= 0) { particles.splice(i, 1); continue; }

        ctx.beginPath();
        ctx.arc(p.x, p.y, 2 + (1 - p.life) * 1.5, 0, Math.PI * 2);
        const r = Math.round(245 - (1 - p.life) * 100);
        const g = Math.round(158 - (1 - p.life) * 120);
        const b = Math.round(11 + (1 - p.life) * 30);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.life})`;
        ctx.fill();
      }

      // Nozzle glow
      const nGrad = ctx.createRadialGradient(nozzleX, nozzleY, 0, nozzleX, nozzleY, 18);
      nGrad.addColorStop(0, 'rgba(249, 115, 22, 0.4)');
      nGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.beginPath();
      ctx.arc(nozzleX, nozzleY, 18, 0, Math.PI * 2);
      ctx.fillStyle = nGrad;
      ctx.fill();

      // Labels
      ctx.fillStyle = '#9ca3af';
      ctx.font = '10px monospace';
      ctx.fillText('PROPELLANT', rx - 10, ry + rh + 20);
      ctx.fillText(`${propellantFraction}%`, rx + 10, ry + rh + 34);

      // Delta-v bar
      const barX = 180;
      const barW = W - 200;
      const barY = H / 2 - 10;
      const barH = 20;
      const maxDv = 50;

      ctx.fillStyle = '#1f2937';
      ctx.fillRect(barX, barY, barW, barH);

      const fillW = Math.min(deltaV / maxDv, 1) * barW;
      const barGrad = ctx.createLinearGradient(barX, 0, barX + fillW, 0);
      barGrad.addColorStop(0, '#ef4444');
      barGrad.addColorStop(1, '#f97316');
      ctx.fillStyle = barGrad;
      ctx.fillRect(barX, barY, fillW, barH);

      // Milestone markers
      ctx.font = '9px monospace';
      milestones.forEach((m) => {
        const mx = barX + (m.dv / maxDv) * barW;
        ctx.strokeStyle = deltaV >= m.dv ? '#4ade80' : '#6b7280';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(mx, barY - 5);
        ctx.lineTo(mx, barY + barH + 5);
        ctx.stroke();
        ctx.fillStyle = deltaV >= m.dv ? '#4ade80' : '#6b7280';
        ctx.fillText(m.name, mx - 10, barY - 10);
      });

      // Delta-v label
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`\u0394v = ${deltaV.toFixed(1)} km/s`, barX, barY - 25);

      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animId);
  }, [exhaustVelocity, propellantFraction, totalMass, deltaV]);

  return {
    controls: (
      <>
        <Slider label="Exhaust Velocity" value={exhaustVelocity} min={1} max={50} step={0.1} unit="km/s" onChange={setExhaustVelocity} />
        <Slider label="Propellant Fraction" value={propellantFraction} min={50} max={99} step={1} unit="%" onChange={setPropellantFraction} />
        <Slider label="Total Mass" value={totalMass} min={10} max={10000} step={10} unit="tons" onChange={setTotalMass} />
        <div style={{ marginTop: 12 }}>
          <Readout label="Delta-v" value={deltaV.toFixed(1)} unit="km/s" />
          <Readout label="Dry Mass" value={mf.toFixed(0)} unit="tons" />
          <Readout label="Can Reach" value={canReach.length > 0 ? canReach.join(', ') : 'Sub-orbital'} />
        </div>
      </>
    ),
    canvas: <canvas ref={canvasRef} width={500} height={300} style={{ width: '100%', height: '100%', borderRadius: 6, border: '1px solid rgba(239,68,68,0.15)' }} />,
    scene: (
      <Scene3D>
        <RocketScene3D propellantFraction={propellantFraction} exhaustVelocity={exhaustVelocity} />
      </Scene3D>
    ),
    equation: <EquationRef latex="\\Delta v = v_e \\ln\\frac{m_0}{m_f}" description="Tsiolkovsky Rocket Equation — The fundamental equation of rocket propulsion" />,
  };
}

function RocketScene3D({ propellantFraction, exhaustVelocity }: { propellantFraction: number; exhaustVelocity: number }) {
  const { invalidate } = useThree();
  const groupRef = useRef<THREE.Group>(null);

  const sparkleCount = Math.round(20 + (exhaustVelocity / 50) * 80);
  const sparkleSpeed = 1 + (exhaustVelocity / 50) * 4;
  const sparkleScale = 0.4 + (exhaustVelocity / 50) * 1.2;

  useEffect(() => { invalidate(); }, [propellantFraction, exhaustVelocity, invalidate]);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.3;
    }
    invalidate();
  });

  return (
    <group ref={groupRef}>
      {/* Rocket body */}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 2, 16]} />
        <meshStandardMaterial color="#374151" roughness={0.5} />
      </mesh>
      {/* Nose cone */}
      <mesh position={[0, 1.8, 0]}>
        <coneGeometry args={[0.3, 0.6, 16]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>
      {/* Propellant section */}
      <mesh position={[0, -0.5 + (propellantFraction / 100) * 1, 0]}>
        <cylinderGeometry args={[0.25, 0.25, (propellantFraction / 100) * 2, 16]} />
        <meshStandardMaterial color="#f97316" transparent opacity={0.6} />
      </mesh>
      {/* Exhaust — dynamic based on exhaust velocity */}
      <Sparkles count={sparkleCount} scale={[0.6, sparkleScale, 0.6]} position={[0, -1, 0]} size={2} speed={sparkleSpeed} color="#ff6600" />
    </group>
  );
}

// ─── Simulator 3: Black Hole ─────────────────────────────────────────────────

function BlackHoleControls() {
  const [mass, setMass] = useState(10);

  const solarMass = 1.989e30;
  const c = 3e8;
  const G = 6.674e-11;
  const M = mass * solarMass;
  const rs = (2 * G * M) / (c * c) / 1000;
  const photonSphere = 1.5 * rs;

  return {
    controls: (
      <>
        <Slider label="Black Hole Mass" value={mass} min={1} max={100} step={1} unit="M☉" onChange={setMass} />
        <div style={{ marginTop: 12 }}>
          <Readout label="Schwarzschild Radius" value={rs.toFixed(1)} unit="km" />
          <Readout label="Photon Sphere" value={photonSphere.toFixed(1)} unit="km" />
          <Readout label="Mass Comparison" value={`${mass}x our Sun`} />
        </div>
      </>
    ),
    canvas: (
      <div style={{ height: '100%', minHeight: 400 }}>
        <BlackHoleShader mass={mass} />
      </div>
    ),
    scene: null,
    equation: <EquationRef latex="r_s = \\frac{2GM}{c^2}" description="Schwarzschild Radius — The boundary of a non-rotating black hole" />,
  };
}

// ─── Simulator 4: Hohmann Transfer ──────────────────────────────────────────

function TransferControls() {
  const [departOrbit, setDepartOrbit] = useState(400);
  const [destOrbit, setDestOrbit] = useState(35786);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const mu = 3.986e14;
  const earthRadius = 6371;
  const r1 = (earthRadius + departOrbit) * 1000;
  const r2 = (earthRadius + destOrbit) * 1000;
  const dv1 = Math.sqrt(mu / r1) * (Math.sqrt((2 * r2) / (r1 + r2)) - 1) / 1000;
  const dv2 = Math.sqrt(mu / r2) * (1 - Math.sqrt((2 * r1) / (r1 + r2))) / 1000;
  const totalDv = dv1 + dv2;
  const transferTime = Math.PI * Math.sqrt((r1 + r2) ** 3 / (8 * mu)) / 3600;

  const transferPhaseRef = useRef(0);

  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    const W = cvs.width;
    const H = cvs.height;
    const cx = W / 2;
    const cy = H / 2;

    let animId: number;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#050810';
      ctx.fillRect(0, 0, W, H);

      // Grid
      ctx.strokeStyle = 'rgba(239,68,68,0.06)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i < W; i += 30) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, H); ctx.stroke(); }
      for (let i = 0; i < H; i += 30) { ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(W, i); ctx.stroke(); }

      const maxOrbit = earthRadius + 42000;
      const scl = Math.min(W, H) * 0.42 / maxOrbit;
      const earthR = earthRadius * scl;
      const innerR = (earthRadius + departOrbit) * scl;
      const outerR = (earthRadius + destOrbit) * scl;

      // Earth
      const eGrad = ctx.createRadialGradient(cx, cy, earthR * 0.2, cx, cy, earthR);
      eGrad.addColorStop(0, '#2dd4bf');
      eGrad.addColorStop(1, '#1e3a5f');
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(earthR, 6), 0, Math.PI * 2);
      ctx.fillStyle = eGrad;
      ctx.fill();

      // Inner orbit (blue)
      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Outer orbit (green)
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Transfer ellipse (orange dashed)
      const semiMajor = (innerR + outerR) / 2;
      const semiMinor = Math.sqrt(innerR * outerR);
      const ecx = cx + (semiMajor - innerR);

      ctx.beginPath();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2;
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.02) {
        const ex = ecx + semiMajor * Math.cos(a) * -1;
        const ey = cy + semiMinor * Math.sin(a);
        if (a === Math.PI) ctx.moveTo(ex, ey);
        else ctx.lineTo(ex, ey);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Burn markers (static)
      ctx.beginPath();
      ctx.arc(cx + innerR, cy, 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.5)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx - outerR, cy, 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.5)';
      ctx.fill();

      // Animated spacecraft
      transferPhaseRef.current += 0.003;
      if (transferPhaseRef.current > 3) transferPhaseRef.current = 0;
      const tp = transferPhaseRef.current;

      let scX: number, scY: number;
      if (tp < 1) {
        // On inner orbit
        const a = tp * 2 * Math.PI;
        scX = cx + innerR * Math.cos(a);
        scY = cy + innerR * Math.sin(a);
      } else if (tp < 2) {
        // On transfer ellipse
        const t = tp - 1;
        const angle = Math.PI + Math.PI * t;
        scX = ecx + semiMajor * Math.cos(angle) * -1;
        scY = cy + semiMinor * Math.sin(angle);
      } else {
        // On outer orbit
        const a = (tp - 2) * 2 * Math.PI + Math.PI;
        scX = cx + outerR * Math.cos(a);
        scY = cy + outerR * Math.sin(a);
      }

      // Draw spacecraft
      ctx.beginPath();
      ctx.arc(scX, scY, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Draw burn flash at transition points
      if ((tp > 0.98 && tp < 1.05) || (tp > 1.95 && tp < 2.05)) {
        ctx.beginPath();
        ctx.arc(scX, scY, 12, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(239, 68, 68, 0.5)';
        ctx.fill();
      }

      // Labels
      ctx.fillStyle = '#60a5fa';
      ctx.font = '9px monospace';
      ctx.fillText(`${departOrbit} km`, cx + innerR + 5, cy - 8);
      ctx.fillStyle = '#4ade80';
      ctx.fillText(`${destOrbit} km`, cx + outerR + 5, cy + 12);
      ctx.fillStyle = '#f97316';
      ctx.fillText('Transfer', cx - 25, cy - semiMinor - 5);

      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animId);
  }, [departOrbit, destOrbit]);

  return {
    controls: (
      <>
        <Slider label="Departure Orbit" value={departOrbit} min={200} max={2000} step={10} unit="km" onChange={setDepartOrbit} />
        <Slider label="Destination Orbit" value={destOrbit} min={1000} max={42000} step={100} unit="km" onChange={setDestOrbit} />
        <div style={{ marginTop: 12 }}>
          <Readout label="Δv₁ (departure)" value={dv1.toFixed(3)} unit="km/s" />
          <Readout label="Δv₂ (arrival)" value={dv2.toFixed(3)} unit="km/s" />
          <Readout label="Total Δv" value={totalDv.toFixed(3)} unit="km/s" />
          <Readout label="Transfer Time" value={transferTime.toFixed(1)} unit="hours" />
        </div>
      </>
    ),
    canvas: <canvas ref={canvasRef} width={500} height={300} style={{ width: '100%', height: '100%', borderRadius: 6, border: '1px solid rgba(239,68,68,0.15)' }} />,
    scene: (
      <Scene3D>
        <TransferScene3D departOrbit={departOrbit} destOrbit={destOrbit} />
      </Scene3D>
    ),
    equation: <EquationRef latex="\\Delta v = \\sqrt{\\frac{\\mu}{r_1}}\\left(\\sqrt{\\frac{2r_2}{r_1+r_2}}-1\\right)" description="Hohmann Transfer — The most fuel-efficient two-impulse orbital transfer" />,
  };
}

function TransferScene3D({ departOrbit, destOrbit }: { departOrbit: number; destOrbit: number }) {
  const { invalidate } = useThree();
  const satRef = useRef<THREE.Mesh>(null);
  const angleRef = useRef(0);

  const earthRadius = 6371;
  const scale = 1 / earthRadius;
  const innerR = (earthRadius + departOrbit) * scale;
  const outerR = (earthRadius + destOrbit) * scale;

  useEffect(() => { invalidate(); }, [departOrbit, destOrbit, invalidate]);

  useFrame((_, delta) => {
    angleRef.current += delta * 0.3;
    if (satRef.current) {
      // Animate along transfer ellipse approximation
      const a = angleRef.current % (Math.PI * 2);
      const r = innerR + (outerR - innerR) * (0.5 - 0.5 * Math.cos(a));
      satRef.current.position.x = Math.cos(a) * r;
      satRef.current.position.z = Math.sin(a) * r;
    }
    invalidate();
  });

  const makeRing = (r: number): [number, number, number][] => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      pts.push([Math.cos(a) * r, 0, Math.sin(a) * r]);
    }
    return pts;
  };

  // Transfer ellipse points
  const transferPts: [number, number, number][] = [];
  for (let i = 0; i <= 32; i++) {
    const a = Math.PI + (i / 32) * Math.PI;
    const semiMajor = (innerR + outerR) / 2;
    const semiMinor = Math.sqrt(innerR * outerR);
    transferPts.push([Math.cos(a) * semiMajor, 0, Math.sin(a) * semiMinor]);
  }

  return (
    <>
      <Sphere args={[1, 32, 32]}>
        <meshStandardMaterial color="#1e6091" roughness={0.8} />
      </Sphere>
      <Line points={makeRing(innerR)} color="#60a5fa" lineWidth={1} />
      <Line points={makeRing(outerR)} color="#4ade80" lineWidth={1} />
      <Line points={transferPts} color="#f97316" lineWidth={2} />
      <mesh ref={satRef}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2} />
      </mesh>
    </>
  );
}

// ─── Simulator 5: E=mc² ─────────────────────────────────────────────────────

function Emc2Controls() {
  const [massExp, setMassExp] = useState(0); // log10(mass in kg)
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const mass = Math.pow(10, massExp);
  const c = 3e8;
  const energy = mass * c * c;
  const tntTons = energy / 4.184e9;
  const hiroshimas = energy / 6.3e13;
  const nycDays = energy / 5e14;

  const formatSci = (n: number): string => {
    if (n < 1000) return n.toFixed(1);
    const exp = Math.floor(Math.log10(n));
    const mantissa = n / Math.pow(10, exp);
    return `${mantissa.toFixed(2)} x 10^${exp}`;
  };

  const ringsRef = useRef<{ radius: number; opacity: number }[]>([]);
  const pulsePhaseRef = useRef(0);
  const frameCountRef = useRef(0);

  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;
    const W = cvs.width;
    const H = cvs.height;
    const rings = ringsRef.current;

    let animId: number;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#050810';
      ctx.fillRect(0, 0, W, H);

      pulsePhaseRef.current += 0.02;
      frameCountRef.current++;

      const cx = W / 2;
      const cy = H / 2;
      const maxR = Math.min(W, H) * 0.4;
      const sphereRadius = maxR * Math.min(1, (massExp + 3) / 5) * 0.3;

      // Spawn new expanding ring every ~60 frames
      if (frameCountRef.current % 60 === 0) {
        rings.push({ radius: Math.max(sphereRadius, 8), opacity: 1.0 });
      }

      // Draw expanding shockwave rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        ring.radius += 1.5;
        ring.opacity -= 0.01;
        if (ring.opacity <= 0) { rings.splice(i, 1); continue; }

        ctx.beginPath();
        ctx.arc(cx, cy, ring.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(251,191,36,${ring.opacity})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Central pulsing glow
      const pulseSize = Math.max(sphereRadius, 8) + Math.sin(pulsePhaseRef.current * 3) * 5;
      const glowGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, pulseSize * 2);
      glowGrad.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
      glowGrad.addColorStop(0.5, 'rgba(251, 191, 36, 0.15)');
      glowGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, pulseSize * 2, 0, Math.PI * 2);
      ctx.fill();

      // Static energy rings (base visualization)
      const pulseR = maxR * Math.min(1, (massExp + 3) / 5);
      for (let r = pulseR; r > 5; r -= 15) {
        const alpha = (r / pulseR) * 0.15;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(251,191,36,${alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Center glow
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(pulseR * 0.3, 5));
      grad.addColorStop(0, 'rgba(255,255,255,0.9)');
      grad.addColorStop(0.5, 'rgba(251,191,36,0.4)');
      grad.addColorStop(1, 'rgba(251,191,36,0)');
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(pulseR * 0.3, 5), 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Bar chart on the right
      const barX = W * 0.6;
      const barW = W * 0.35;
      const bars = [
        { label: 'TNT (tons)', value: Math.log10(Math.max(tntTons, 1)), max: 20, color: '#ef4444' },
        { label: 'Hiroshimas', value: Math.log10(Math.max(hiroshimas, 0.01)), max: 15, color: '#f97316' },
        { label: 'NYC days', value: Math.log10(Math.max(nycDays, 0.001)), max: 10, color: '#fbbf24' },
      ];

      bars.forEach((bar, i) => {
        const by = 40 + i * 60;
        ctx.fillStyle = '#9ca3af';
        ctx.font = '10px monospace';
        ctx.fillText(bar.label, barX, by - 5);

        ctx.fillStyle = '#1f2937';
        ctx.fillRect(barX, by, barW, 16);

        const frac = Math.max(0, Math.min(1, bar.value / bar.max));
        ctx.fillStyle = bar.color;
        ctx.fillRect(barX, by, barW * frac, 16);
      });

      // Mass label
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`m = ${mass >= 1 ? mass.toFixed(mass < 10 ? 1 : 0) : mass.toExponential(1)} kg`, 10, 20);
      ctx.fillStyle = '#ef4444';
      ctx.fillText(`E = ${formatSci(energy)} J`, 10, 38);

      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animId);
  }, [massExp, mass, energy, tntTons, hiroshimas, nycDays]);

  return {
    controls: (
      <>
        <Slider label="Mass (log scale)" value={massExp} min={-3} max={2} step={0.1} unit="kg exp" onChange={setMassExp} />
        <div style={{ marginTop: 4, fontSize: 11, color: '#9ca3af' }}>
          Actual mass: <span style={{ color: '#fbbf24' }}>{mass >= 1 ? mass.toFixed(mass < 10 ? 1 : 0) : mass.toExponential(1)} kg</span>
        </div>
        <div style={{ marginTop: 12 }}>
          <Readout label="Energy" value={formatSci(energy)} unit="J" />
          <Readout label="TNT Equivalent" value={formatSci(tntTons)} unit="tons" />
          <Readout label="Hiroshima Bombs" value={formatSci(hiroshimas)} />
          <Readout label="Powers NYC for" value={nycDays >= 1 ? nycDays.toFixed(1) : nycDays.toExponential(1)} unit="days" />
        </div>
      </>
    ),
    canvas: <canvas ref={canvasRef} width={500} height={300} style={{ width: '100%', height: '100%', borderRadius: 6, border: '1px solid rgba(239,68,68,0.15)' }} />,
    scene: (
      <Scene3D>
        <Emc2Scene3D massExp={massExp} />
      </Scene3D>
    ),
    equation: <EquationRef latex="E = mc^2" description="Mass-Energy Equivalence — Einstein's most famous equation" />,
  };
}

function Emc2Scene3D({ massExp }: { massExp: number }) {
  const { invalidate } = useThree();
  const sphereRef = useRef<THREE.Mesh>(null);

  const scale = 0.3 + ((massExp + 3) / 5) * 1.2;
  // Color: warm yellow for small, brilliant white for large
  const t = (massExp + 3) / 5;
  const color = new THREE.Color().lerpColors(new THREE.Color('#fbbf24'), new THREE.Color('#ffffff'), Math.min(t, 1));

  useEffect(() => { invalidate(); }, [massExp, invalidate]);

  useFrame((_, delta) => {
    if (sphereRef.current) {
      sphereRef.current.rotation.y += delta * 0.5;
    }
    invalidate();
  });

  return (
    <>
      <Sphere ref={sphereRef} args={[scale, 32, 32]}>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.5}
          roughness={0.2}
        />
      </Sphere>
      <Sparkles count={80} scale={[scale * 4, scale * 4, scale * 4]} size={2} speed={1.5} color={color.getHexString()} />
    </>
  );
}

// ─── Main PhysicsLab Component ──────────────────────────────────────────────

const TABS: { id: SimId; label: string }[] = [
  { id: 'orbital', label: 'ORBITAL' },
  { id: 'rocket', label: 'ROCKET' },
  { id: 'blackhole', label: 'BLACK HOLE' },
  { id: 'transfer', label: 'TRANSFER' },
  { id: 'emc2', label: 'E=mc\u00B2' },
];

export default function PhysicsLab() {
  const [activeTab, setActiveTab] = useState<SimId>('orbital');

  // Each simulator uses hooks, so we must call ALL of them every render
  // to maintain stable hook ordering. We show/hide based on activeTab.
  const orbital = OrbitalControls();
  const rocket = RocketControls();
  const blackhole = BlackHoleControls();
  const transfer = TransferControls();
  const emc2 = Emc2Controls();

  const sims: Record<SimId, ReturnType<typeof OrbitalControls>> = {
    orbital, rocket, blackhole, transfer, emc2,
  };
  const sim = sims[activeTab];

  return (
    <div style={{ fontFamily: 'ui-monospace, monospace', color: '#e5e7eb', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{ flexShrink: 0, marginBottom: 12 }}>
        <div style={{ color: 'rgba(239,68,68,0.6)', fontSize: 10, letterSpacing: 3, marginBottom: 4 }}>STATION 05</div>
        <h2 style={{ color: '#ef4444', fontSize: 16, fontWeight: 'bold', letterSpacing: 4, margin: 0 }}>PHYSICS LAB</h2>
        <div style={{ marginTop: 8, height: 1, background: 'linear-gradient(to right, rgba(239,68,68,0.4), transparent)' }} />
      </header>

      {/* Tab bar */}
      <div style={{ display: 'flex', gap: 2, marginBottom: 16, flexShrink: 0, flexWrap: 'wrap' }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '6px 14px',
              fontSize: 11,
              fontFamily: 'ui-monospace, monospace',
              letterSpacing: 2,
              textTransform: 'uppercase',
              border: '1px solid',
              borderColor: activeTab === tab.id ? '#ef4444' : 'rgba(239,68,68,0.2)',
              background: activeTab === tab.id ? 'rgba(239,68,68,0.15)' : 'rgba(0,0,0,0.4)',
              color: activeTab === tab.id ? '#ef4444' : '#6b7280',
              cursor: 'pointer',
              borderRadius: 4,
              boxShadow: activeTab === tab.id ? '0 0 12px rgba(239,68,68,0.3)' : 'none',
              transition: 'all 0.2s',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main content: grid layout */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '300px 1fr', gap: 16, minHeight: 0, overflow: 'auto' }}>
        {/* Left: Controls */}
        <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 6, padding: 16, overflowY: 'auto' }}>
          <div style={{ fontSize: 10, letterSpacing: 2, color: '#6b7280', marginBottom: 12, textTransform: 'uppercase' }}>Controls</div>
          {sim.controls}
          {sim.equation}
        </div>

        {/* Right: Visualizations */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
          {sim.scene ? (
            <>
              {/* 2D Canvas */}
              <div style={{ flex: 1, minHeight: 200 }}>
                {sim.canvas}
              </div>
              {/* 3D Scene */}
              <div style={{ flexShrink: 0 }}>
                {sim.scene}
              </div>
            </>
          ) : (
            /* Full height canvas (for shader-based sims like black hole) */
            <div style={{ flex: 1, minHeight: 400 }}>
              {sim.canvas}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
