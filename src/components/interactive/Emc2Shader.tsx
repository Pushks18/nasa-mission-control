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
  uniform float uMass;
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

  float noise2(vec2 x) {
    vec2 p = floor(x);
    vec2 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    float n = p.x + p.y * 157.0;
    return mix(mix(hash(n), hash(n + 1.0), f.x),
               mix(hash(n + 157.0), hash(n + 158.0), f.x), f.y);
  }

  float fbm3(vec3 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise3(p);
      p *= 2.0;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = (vUv - 0.5) * 2.0;
    uv.x *= uResolution.x / uResolution.y;

    // Apply camera rotation as 2D view transformation
    float cosY = cos(uCamRotY);
    float sinY = sin(uCamRotY);
    float cosX = cos(uCamRotX - 0.15);
    vec2 rotatedUv = vec2(
      uv.x * cosY - uv.y * sinY * 0.15,
      uv.y * (1.0 + cosX * 0.1) + uv.x * sinY * 0.15
    );
    float zoomScale = 3.0 / uCamDist;
    rotatedUv *= zoomScale;
    uv = rotatedUv;

    float dist = length(uv);
    float angle = atan(uv.y, uv.x);

    // Mass drives visual scale (logarithmic: 0.001 to 100)
    float logMass = log2(max(uMass, 0.001));
    // Map logMass from ~-10 to ~6.6 into 0..1 range
    float massT = clamp((logMass + 10.0) / 16.6, 0.0, 1.0);

    // Sphere radius scales with log(mass)
    float sphereRadius = 0.08 + massT * 0.22;

    vec3 col = vec3(0.0);

    // ─── Background ─────────────────────────────────────────────────────
    // Deep black with subtle blue-shift near energy source
    col = vec3(0.005, 0.005, 0.02);
    float bgBlue = exp(-dist * dist / 1.5) * 0.03;
    col += vec3(0.0, 0.01, 0.04) * bgBlue / max(dist, 0.01);

    // ─── Volumetric rays (god rays) ─────────────────────────────────────
    // Radial light beams from center
    float rayCount = 12.0;
    float rayAngle = angle * rayCount / TAU;
    float rayNoise = noise2(vec2(rayAngle + uTime * 0.1, dist * 3.0));
    float rays = pow(rayNoise, 3.0) * 0.5;
    float rayFalloff = exp(-dist * 2.0) * (1.0 - smoothstep(0.0, sphereRadius * 1.2, dist) * 0.3);

    // Ray color shifts with mass
    vec3 rayColor = mix(vec3(0.6, 0.35, 0.05), vec3(0.8, 0.8, 0.7), massT);
    col += rayColor * rays * rayFalloff * (0.3 + massT * 0.7);

    // ─── Shockwave rings ────────────────────────────────────────────────
    // Multiple expanding rings, spawned periodically
    for (float i = 0.0; i < 5.0; i++) {
      float ringPhase = fract(uTime * 0.25 + i * 0.2);
      float ringRadius = sphereRadius + ringPhase * 1.2;
      float ringWidth = 0.01 + ringPhase * 0.02;
      float ringFade = (1.0 - ringPhase);
      float ringDist = abs(dist - ringRadius);
      float ring = smoothstep(ringWidth, ringWidth * 0.2, ringDist) * ringFade * ringFade;

      vec3 ringColor = mix(vec3(0.9, 0.6, 0.15), vec3(1.0, 0.9, 0.7), massT);
      col += ringColor * ring * 0.4;
    }

    // ─── Particle field ─────────────────────────────────────────────────
    // Tiny bright dots, more concentrated near sphere, drifting outward
    for (float i = 0.0; i < 40.0; i++) {
      float seed = i * 13.7;
      float pAngle = hash(seed) * TAU;
      float pPhase = fract(uTime * 0.15 + hash(seed + 1.0));
      float pDist = sphereRadius * 0.5 + pPhase * 1.5;
      pAngle += pPhase * 0.5; // slight spiral

      vec2 pPos = vec2(cos(pAngle), sin(pAngle)) * pDist;
      float pScreenDist = length(uv - pPos);
      float pBright = smoothstep(0.006, 0.001, pScreenDist) * (1.0 - pPhase) * 0.7;

      vec3 pColor = mix(vec3(1.0, 0.7, 0.2), vec3(1.0, 1.0, 0.9), massT);
      col += pColor * pBright;
    }

    // ─── Central energy sphere ──────────────────────────────────────────
    if (dist < sphereRadius) {
      // Procedural plasma/energy texture on sphere surface
      float sphereT = dist / sphereRadius;

      // Plasma noise (animated)
      vec3 noiseCoord = vec3(uv * 5.0 / sphereRadius, uTime * 0.5);
      float plasma = fbm3(noiseCoord);
      float plasma2 = fbm3(noiseCoord * 2.0 + vec3(100.0, 0.0, uTime * 0.3));

      // Color shifts from warm amber (low mass) to brilliant white (high mass)
      vec3 coreColor;
      if (massT < 0.3) {
        coreColor = mix(vec3(0.7, 0.4, 0.05), vec3(0.9, 0.6, 0.1), massT / 0.3);
      } else if (massT < 0.7) {
        float t = (massT - 0.3) / 0.4;
        coreColor = mix(vec3(0.9, 0.6, 0.1), vec3(1.0, 0.9, 0.5), t);
      } else {
        float t = (massT - 0.7) / 0.3;
        coreColor = mix(vec3(1.0, 0.9, 0.5), vec3(1.0, 1.0, 0.95), t);
      }

      // Surface variation
      float surfaceDetail = plasma * 0.3 + plasma2 * 0.2;
      vec3 sphereCol = coreColor * (0.7 + surfaceDetail);

      // Bright core
      float coreBright = smoothstep(0.5, 0.0, sphereT);
      sphereCol += vec3(1.0, 1.0, 0.95) * coreBright * 0.5;

      col = sphereCol;
    }

    // ─── Sphere edge glow ──────────────────────────────────────────────
    float edgeDist = abs(dist - sphereRadius);
    float edgeGlow = exp(-edgeDist * edgeDist / (0.001 + sphereRadius * 0.005));
    vec3 edgeColor = mix(vec3(1.0, 0.6, 0.1), vec3(1.0, 1.0, 0.9), massT);
    col += edgeColor * edgeGlow * 0.6;

    // ─── Outer halo ────────────────────────────────────────────────────
    float halo = exp(-dist * dist / (sphereRadius * sphereRadius * 4.0));
    vec3 haloColor = mix(vec3(0.5, 0.25, 0.02), vec3(0.7, 0.6, 0.4), massT);
    col += haloColor * halo * 0.3;

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface Props {
  mass: number;
}

export default function Emc2Shader({ mass }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animFrameRef = useRef<number>(0);

  const [isDragging, setIsDragging] = useState(false);
  const [rotation, setRotation] = useState({ x: 0.15, y: 0 });
  const [zoom, setZoom] = useState(3.0);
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
        uMass: { value: mass },
        uCamRotX: { value: 0.15 },
        uCamRotY: { value: 0 },
        uCamDist: { value: 3.0 },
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
      materialRef.current.uniforms.uMass.value = mass;
    }
  }, [mass]);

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
          setZoom(prev => Math.max(1.5, Math.min(6, prev + e.deltaY * 0.005)));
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
