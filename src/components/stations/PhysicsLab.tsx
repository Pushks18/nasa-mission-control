// PhysicsLab.tsx — Interactive Physics Lab with 5 simulators (React island)
import { useState, useEffect, useRef } from 'react';
import 'katex/dist/katex.min.css';
import BlackHoleShader from '../interactive/BlackHoleShader';
import OrbitalShader from '../interactive/OrbitalShader';
import RocketShader from '../interactive/RocketShader';
import TransferShader from '../interactive/TransferShader';
import Emc2Shader from '../interactive/Emc2Shader';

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
  const [html, setHtml] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    import('katex').then((mod) => {
      if (cancelled) return;
      const renderToString = (mod as any).default?.renderToString || (mod as any).renderToString;
      if (renderToString) {
        try {
          const out = renderToString(latex, { throwOnError: false, displayMode: true });
          setHtml(out);
        } catch {
          setHtml('');
        }
      }
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [latex]);

  return (
    <div style={{ borderTop: '1px solid rgba(239,68,68,0.2)', paddingTop: 12, marginTop: 16 }}>
      {html ? (
        <div
          key={latex}
          dangerouslySetInnerHTML={{ __html: html }}
          style={{ fontSize: 22, textAlign: 'center', padding: '12px 0' }}
        />
      ) : (
        <div
          key={latex + '-loading'}
          style={{
            fontSize: 14,
            textAlign: 'center',
            padding: '12px 0',
            color: '#fbbf24',
            fontStyle: 'italic',
            fontFamily: 'Georgia, serif',
            minHeight: 40,
          }}
        >
          Loading equation...
        </div>
      )}
      <p style={{ color: '#6b7280', fontSize: 10, textAlign: 'center', marginTop: 4 }}>{description}</p>
    </div>
  );
}



// ─── Simulator 1: Orbital Mechanics ──────────────────────────────────────────

function OrbitalControls() {
  const [altitude, setAltitude] = useState(420);
  const [planetMass, setPlanetMass] = useState(1.0);

  const G = 6.674e-11;
  const earthMass = 5.972e24;
  const earthRadius = 6371;
  const M = planetMass * earthMass;
  const r = (earthRadius + altitude) * 1000;
  const period = 2 * Math.PI * Math.sqrt(r ** 3 / (G * M));
  const velocity = Math.sqrt(G * M / r) / 1000;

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
    canvas: (
      <div style={{ height: '100%', minHeight: 400 }}>
        <OrbitalShader altitude={altitude} planetMass={planetMass} />
      </div>
    ),
    scene: null,
    equation: <EquationRef latex="T^2 = \\frac{4\\pi^2}{GM} a^3" description="Kepler's Third Law — Orbital period squared is proportional to semi-major axis cubed" />,
  };
}

// OrbitalScene3D removed — replaced by OrbitalShader

// ─── Simulator 2: Rocket Equation ────────────────────────────────────────────

function RocketControls() {
  const [exhaustVelocity, setExhaustVelocity] = useState(4.4);
  const [propellantFraction, setPropellantFraction] = useState(85);
  const [totalMass, setTotalMass] = useState(2970);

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
    canvas: (
      <div style={{ height: '100%', minHeight: 400 }}>
        <RocketShader exhaustVelocity={exhaustVelocity} propellantFraction={propellantFraction} deltaV={deltaV} />
      </div>
    ),
    scene: null,
    equation: <EquationRef latex="\\Delta v = v_e \\ln\\frac{m_0}{m_f}" description="Tsiolkovsky Rocket Equation — The fundamental equation of rocket propulsion" />,
  };
}

// RocketScene3D removed — replaced by RocketShader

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

  const mu = 3.986e14;
  const earthRadius = 6371;
  const r1 = (earthRadius + departOrbit) * 1000;
  const r2 = (earthRadius + destOrbit) * 1000;
  const dv1 = Math.sqrt(mu / r1) * (Math.sqrt((2 * r2) / (r1 + r2)) - 1) / 1000;
  const dv2 = Math.sqrt(mu / r2) * (1 - Math.sqrt((2 * r1) / (r1 + r2))) / 1000;
  const totalDv = dv1 + dv2;
  const transferTime = Math.PI * Math.sqrt((r1 + r2) ** 3 / (8 * mu)) / 3600;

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
    canvas: (
      <div style={{ height: '100%', minHeight: 400 }}>
        <TransferShader departOrbit={departOrbit} destOrbit={destOrbit} />
      </div>
    ),
    scene: null,
    equation: <EquationRef latex="\\Delta v = \\sqrt{\\frac{\\mu}{r_1}}\\left(\\sqrt{\\frac{2r_2}{r_1+r_2}}-1\\right)" description="Hohmann Transfer — The most fuel-efficient two-impulse orbital transfer" />,
  };
}

// TransferScene3D removed — replaced by TransferShader

// ─── Simulator 5: E=mc² ─────────────────────────────────────────────────────

function Emc2Controls() {
  const [massExp, setMassExp] = useState(0); // log10(mass in kg)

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
    canvas: (
      <div style={{ height: '100%', minHeight: 400 }}>
        <Emc2Shader mass={mass} />
      </div>
    ),
    scene: null,
    equation: <EquationRef latex="E = mc^2" description="Mass-Energy Equivalence — Einstein's most famous equation" />,
  };
}

// Emc2Scene3D removed — replaced by Emc2Shader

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
