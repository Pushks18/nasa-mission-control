import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const vertexShader = `
  varying vec2 vUv;
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vUv = uv;
  }
`;

const fragmentShader = `
  varying vec2 vUv;
  uniform vec2 uResolution;
  uniform float uAltitude;
  uniform float uPlanetMass;
  uniform float uTime;
  uniform float uCamRotX;
  uniform float uCamRotY;
  uniform float uCamDist;

  #define PI 3.1415926535
  #define TAU 6.2831853071

  // ─── Noise ────────────────────────────────────────────────────────────────
  float hash(float n) { return fract(sin(n) * 43758.5453123); }
  float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  float noise3(vec3 x) {
    vec3 p = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    float n = p.x + p.y * 157.0 + 113.0 * p.z;
    return mix(mix(mix(hash(n), hash(n + 1.0), f.x),
                   mix(hash(n + 157.0), hash(n + 158.0), f.x), f.y),
               mix(mix(hash(n + 113.0), hash(n + 114.0), f.x),
                   mix(hash(n + 270.0), hash(n + 271.0), f.x), f.y), f.z);
  }

  float fbm(vec3 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise3(p);
      p *= 2.0;
      a *= 0.5;
    }
    return v;
  }

  // ─── Ray-sphere intersection ──────────────────────────────────────────────
  vec2 raySphere(vec3 ro, vec3 rd, vec3 center, float radius) {
    vec3 oc = ro - center;
    float b = dot(oc, rd);
    float c = dot(oc, oc) - radius * radius;
    float h = b * b - c;
    if (h < 0.0) return vec2(-1.0);
    h = sqrt(h);
    return vec2(-b - h, -b + h);
  }

  // ─── Earth shading ───────────────────────────────────────────────────────
  vec3 earthColor(vec3 pos, vec3 normal) {
    // Latitude-based features
    float lat = asin(normal.y) / (PI * 0.5);  // -1..1
    float lon = atan(normal.z, normal.x);

    // Noise for continent shapes
    float continent = fbm(pos * 2.5);
    float detail = fbm(pos * 8.0);

    // Polar caps
    float polar = smoothstep(0.65, 0.85, abs(lat));

    // Ocean vs land
    float landMask = smoothstep(0.42, 0.48, continent);

    // Ocean: deep blue
    vec3 ocean = mix(vec3(0.02, 0.08, 0.35), vec3(0.05, 0.15, 0.45), detail);

    // Land: green to brown
    vec3 land = mix(vec3(0.1, 0.35, 0.08), vec3(0.35, 0.25, 0.1), detail);
    // Mountains / deserts near equator
    land = mix(land, vec3(0.4, 0.35, 0.2), smoothstep(0.55, 0.7, continent));

    vec3 surface = mix(ocean, land, landMask);

    // Polar caps override
    surface = mix(surface, vec3(0.85, 0.9, 0.95), polar);

    // Simple diffuse lighting
    vec3 lightDir = normalize(vec3(1.0, 0.8, 0.5));
    float diff = max(dot(normal, lightDir), 0.0) * 0.8 + 0.2;

    return surface * diff;
  }

  // ─── Starfield ────────────────────────────────────────────────────────────
  vec3 stars(vec3 dir) {
    float s = pow(noise3(dir * 300.0), 20.0) * 2.0;
    float s2 = pow(noise3(dir * 600.0), 25.0) * 1.5;
    return vec3(s + s2 * 0.8, s + s2 * 0.9, s + s2);
  }

  void main() {
    vec2 uv = (vUv - 0.5) * 2.0;
    uv.x *= uResolution.x / uResolution.y;

    // Camera setup — rotatable via mouse drag
    float camDist = uCamDist;
    vec3 ro = vec3(
      camDist * sin(uCamRotY) * cos(uCamRotX),
      camDist * sin(uCamRotX),
      -camDist * cos(uCamRotY) * cos(uCamRotX)
    );
    vec3 target = vec3(0.0, 0.0, 0.0);
    vec3 fwd = normalize(target - ro);
    vec3 right = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));
    vec3 up = cross(right, fwd);
    vec3 rd = normalize(fwd + uv.x * right + uv.y * up);

    // Earth
    float earthRadius = 0.8;
    vec2 tEarth = raySphere(ro, rd, vec3(0.0), earthRadius);

    // Orbit parameters — map altitude to visual scale
    // Altitude range: 200-40000 km, Earth radius 6371 km
    float altRatio = uAltitude / 6371.0;
    float orbitRadius = earthRadius * (1.0 + altRatio);

    // Orbital period: T prop to sqrt(r^3 / M)
    float G_scaled = 1.0;
    float r_m = (6371.0 + uAltitude) * 1000.0;
    float period = TAU * sqrt(pow(r_m, 3.0) / (6.674e-11 * uPlanetMass * 5.972e24));
    float angularSpeed = TAU / period;

    // Satellite angle
    float satAngle = uTime * angularSpeed * 5000.0; // speed up for visibility

    vec3 col = vec3(0.0);

    // Background starfield
    col = stars(rd) + vec3(0.0, 0.0, 0.015);

    // ─── Atmosphere glow ──────────────────────────────────────────────────
    // Compute closest approach to sphere surface for atmosphere
    vec3 oc = ro;
    float b = dot(oc, rd);
    float closestDist = length(oc + rd * max(-b, 0.0));
    float atmosRadius = earthRadius * 1.08;

    if (closestDist < atmosRadius) {
      float atmosEdge = smoothstep(atmosRadius, earthRadius, closestDist);
      vec3 atmosColor = mix(vec3(0.3, 0.5, 1.0), vec3(0.4, 0.7, 1.0), atmosEdge);
      float atmosStrength = atmosEdge * 0.4;
      if (tEarth.x < 0.0) {
        // Ray misses earth, show atmosphere haze
        col += atmosColor * atmosStrength;
      }
    }

    // ─── Orbit ring (projected onto the orbital plane y=0) ──────────────
    // Intersect ray with y=0 plane
    float tPlane = -ro.y / rd.y;
    if (tPlane > 0.0) {
      vec3 planePos = ro + rd * tPlane;
      float distFromCenter = length(planePos.xz);
      float ringDist = abs(distFromCenter - orbitRadius);

      // Anti-aliased ring
      float ringWidth = 0.015 + orbitRadius * 0.005;
      float ring = smoothstep(ringWidth, ringWidth * 0.3, ringDist);

      // Only show ring if it's not behind Earth
      if (tEarth.x < 0.0 || tPlane < tEarth.x) {
        vec3 ringColor = vec3(0.29, 0.87, 0.5); // #4ade80
        // Glow
        float glow = exp(-ringDist * ringDist / (ringWidth * ringWidth * 8.0)) * 0.3;
        col += ringColor * (ring * 0.8 + glow);
      }

      // ─── Satellite ────────────────────────────────────────────────────
      vec3 satPos3D = vec3(cos(satAngle) * orbitRadius, 0.0, sin(satAngle) * orbitRadius);
      float satDist2D = length(planePos.xz - satPos3D.xz);
      float satSize = 0.025 + orbitRadius * 0.003;
      float sat = smoothstep(satSize, satSize * 0.2, satDist2D);

      if (tEarth.x < 0.0 || tPlane < tEarth.x) {
        col += vec3(1.0, 1.0, 0.9) * sat;
        // Satellite glow
        float satGlow = exp(-satDist2D * satDist2D / (satSize * satSize * 12.0)) * 0.5;
        col += vec3(0.29, 0.87, 0.5) * satGlow;
      }

      // ─── Trail (fading arc behind satellite) ──────────────────────────
      float pointAngle = atan(planePos.z, planePos.x);
      float angleDiff = mod(satAngle - pointAngle, TAU);
      // Trail spans ~120 degrees behind
      float trailFade = smoothstep(2.1, 0.0, angleDiff) * smoothstep(0.0, 0.05, angleDiff);
      float onOrbit = smoothstep(ringWidth * 1.5, ringWidth * 0.5, ringDist);

      if (tEarth.x < 0.0 || tPlane < tEarth.x) {
        col += vec3(0.29, 0.87, 0.5) * trailFade * onOrbit * 0.35;
      }
    }

    // ─── Earth surface ──────────────────────────────────────────────────
    if (tEarth.x > 0.0) {
      vec3 hitPos = ro + rd * tEarth.x;
      vec3 normal = normalize(hitPos);
      col = earthColor(hitPos, normal);

      // Atmosphere rim on the visible edge
      float rim = 1.0 - max(dot(normal, -rd), 0.0);
      col += vec3(0.2, 0.4, 0.9) * pow(rim, 3.0) * 0.6;
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface Props {
  altitude: number;
  planetMass: number;
}

export default function OrbitalShader({ altitude, planetMass }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animFrameRef = useRef<number>(0);

  const [isDragging, setIsDragging] = useState(false);
  const [rotation, setRotation] = useState({ x: 0.15, y: 0 });
  const [zoom, setZoom] = useState(3.5);
  const lastMouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight || 400;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 1;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const fovRadians = (camera.fov * Math.PI) / 180;
    const yFov = camera.position.z * Math.tan(fovRadians / 2) * 2;
    const geometry = new THREE.PlaneGeometry(yFov * camera.aspect, yFov);

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uResolution: { value: new THREE.Vector2(width, height) },
        uTime: { value: 0 },
        uAltitude: { value: altitude },
        uPlanetMass: { value: planetMass },
        uCamRotX: { value: 0.15 },
        uCamRotY: { value: 0 },
        uCamDist: { value: 3.5 },
      },
      vertexShader,
      fragmentShader,
    });
    materialRef.current = material;

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const startTime = Date.now();
    function animate() {
      material.uniforms.uTime.value = (Date.now() - startTime) / 1000;
      renderer.render(scene, camera);
      animFrameRef.current = requestAnimationFrame(animate);
    }
    animate();

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      renderer.dispose();
      geometry.dispose();
      material.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uAltitude.value = altitude;
    }
  }, [altitude]);

  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uPlanetMass.value = planetMass;
    }
  }, [planetMass]);

  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uCamRotX.value = rotation.x;
      materialRef.current.uniforms.uCamRotY.value = rotation.y;
    }
  }, [rotation]);

  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uCamDist.value = zoom;
    }
  }, [zoom]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
      <div
        ref={containerRef}
        onMouseDown={(e) => { setIsDragging(true); lastMouse.current = { x: e.clientX, y: e.clientY }; }}
        onMouseMove={(e) => {
          if (!isDragging) return;
          const dx = (e.clientX - lastMouse.current.x) * 0.005;
          const dy = (e.clientY - lastMouse.current.y) * 0.005;
          setRotation(prev => ({
            x: Math.max(-0.8, Math.min(0.8, prev.x + dy)),
            y: prev.y + dx,
          }));
          lastMouse.current = { x: e.clientX, y: e.clientY };
        }}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
        onWheel={(e) => {
          e.preventDefault();
          setZoom(prev => Math.max(2, Math.min(8, prev + e.deltaY * 0.005)));
        }}
        style={{
          width: '100%',
          flex: 1,
          minHeight: 350,
          borderRadius: 6,
          overflow: 'hidden',
          border: '1px solid rgba(239,68,68,0.15)',
          cursor: isDragging ? 'grabbing' : 'grab',
        }}
      />
      <p style={{
        color: '#6b7280',
        fontSize: 10,
        textAlign: 'center',
        marginTop: 6,
        marginBottom: 0,
        fontFamily: 'ui-monospace, monospace',
        letterSpacing: 1,
      }}>
        Click and drag to rotate &bull; Scroll to zoom
      </p>
    </div>
  );
}
