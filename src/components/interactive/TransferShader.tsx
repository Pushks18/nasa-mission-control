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
  uniform float uDepartOrbit;
  uniform float uDestOrbit;
  uniform float uTime;
  uniform float uCamRotX;
  uniform float uCamRotY;
  uniform float uCamDist;

  #define PI 3.1415926535
  #define TAU 6.2831853071

  // ─── Noise ────────────────────────────────────────────────────────────────
  float hash(float n) { return fract(sin(n) * 43758.5453123); }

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

    vec3 col = vec3(0.0);

    // ─── Background starfield ──────────────────────────────────────────
    col = vec3(0.01, 0.01, 0.03);
    vec3 starDir = normalize(vec3(uv, -1.0));
    float s = pow(noise3(starDir * 300.0), 20.0) * 2.0;
    float s2 = pow(noise3(starDir * 600.0), 25.0) * 1.5;
    col += vec3(s + s2 * 0.8, s + s2 * 0.9, s + s2);

    // Map orbits to screen space
    float earthRadius = 6371.0;
    float maxOrbitKm = earthRadius + 42000.0;
    float scl = 0.85 / maxOrbitKm;

    float earthR = earthRadius * scl;
    float innerR = (earthRadius + uDepartOrbit) * scl;
    float outerR = (earthRadius + uDestOrbit) * scl;

    float distFromCenter = length(uv);

    // ─── Earth ──────────────────────────────────────────────────────────
    // Small procedural sphere with atmosphere
    vec3 ro = vec3(0.0, 0.0, 2.0);
    vec3 rd = normalize(vec3(uv, -1.0));
    vec2 tEarth = raySphere(ro, rd, vec3(0.0), earthR);

    if (tEarth.x > 0.0) {
      vec3 hitPos = ro + rd * tEarth.x;
      vec3 normal = normalize(hitPos);
      vec3 lightDir = normalize(vec3(1.0, 0.5, 1.0));
      float diff = max(dot(normal, lightDir), 0.0) * 0.7 + 0.3;
      col = vec3(0.08, 0.25, 0.55) * diff;
      // Rim
      float rim = 1.0 - max(dot(normal, -rd), 0.0);
      col += vec3(0.2, 0.4, 0.8) * pow(rim, 3.0) * 0.4;
    }

    // Atmosphere glow
    float atmosDist = abs(distFromCenter - earthR);
    float atmosGlow = exp(-atmosDist * atmosDist / (earthR * earthR * 0.05)) * 0.2;
    col += vec3(0.15, 0.3, 0.8) * atmosGlow;

    // ─── Inner orbit (blue) ─────────────────────────────────────────────
    float innerDist = abs(distFromCenter - innerR);
    float innerRingWidth = 0.004;
    float innerRing = smoothstep(innerRingWidth, innerRingWidth * 0.3, innerDist);
    float innerGlow = exp(-innerDist * innerDist / (innerRingWidth * innerRingWidth * 20.0)) * 0.3;
    col += vec3(0.38, 0.65, 0.98) * (innerRing * 0.7 + innerGlow); // #60a5fa

    // ─── Outer orbit (green) ────────────────────────────────────────────
    float outerDist = abs(distFromCenter - outerR);
    float outerRingWidth = 0.004;
    float outerRing = smoothstep(outerRingWidth, outerRingWidth * 0.3, outerDist);
    float outerGlow = exp(-outerDist * outerDist / (outerRingWidth * outerRingWidth * 20.0)) * 0.3;
    col += vec3(0.29, 0.87, 0.5) * (outerRing * 0.7 + outerGlow); // #4ade80

    // ─── Transfer ellipse (orange, dashed) ──────────────────────────────
    float semiMajor = (innerR + outerR) / 2.0;
    float semiMinor = sqrt(innerR * outerR);
    // Ellipse center offset so it's tangent to inner orbit on right, outer on left
    float ellipseCenterX = semiMajor - innerR;

    // Point on ellipse check: ((x-cx)/a)^2 + (y/b)^2 = 1
    vec2 ep = vec2(uv.x + ellipseCenterX, uv.y);
    float ellipseVal = (ep.x * ep.x) / (semiMajor * semiMajor) + (ep.y * ep.y) / (semiMinor * semiMinor);
    float ellipseDist = abs(ellipseVal - 1.0) * semiMajor * 0.5; // approximate distance

    // Only show the lower half (transfer goes below for half orbit)
    // Actually show the half that connects: right side inner to left side outer
    float angle = atan(uv.y, -(uv.x + ellipseCenterX));
    float showTransfer = step(0.0, angle) * step(angle, PI); // upper half in flipped coords
    // Dashed pattern
    float dashPattern = step(0.5, fract(angle * 8.0 / PI));

    float transferWidth = 0.006;
    float transferRing = smoothstep(transferWidth, transferWidth * 0.2, ellipseDist);
    float transferGlow = exp(-ellipseDist * ellipseDist / (transferWidth * transferWidth * 15.0)) * 0.25;

    col += vec3(0.98, 0.45, 0.09) * (transferRing * 0.8 + transferGlow) * showTransfer * dashPattern; // #f97316

    // ─── Animated spacecraft ────────────────────────────────────────────
    // Phase: 0-1 inner orbit, 1-2 transfer, 2-3 outer orbit
    float totalPhase = mod(uTime * 0.3, 3.0);

    vec2 scPos;
    if (totalPhase < 1.0) {
      // Inner orbit
      float a = totalPhase * TAU;
      scPos = vec2(cos(a) * innerR, sin(a) * innerR);
    } else if (totalPhase < 2.0) {
      // Transfer ellipse
      float t = totalPhase - 1.0;
      float a = PI + PI * t; // go from right (inner) to left (outer)
      scPos = vec2(-ellipseCenterX + cos(a) * semiMajor, sin(a) * semiMinor);
    } else {
      // Outer orbit
      float a = (totalPhase - 2.0) * TAU + PI;
      scPos = vec2(cos(a) * outerR, sin(a) * outerR);
    }

    float scDist = length(uv - scPos);
    float scSize = 0.012;
    float scBright = smoothstep(scSize, scSize * 0.15, scDist);
    float scGlow = exp(-scDist * scDist / (scSize * scSize * 8.0)) * 0.5;
    col += vec3(1.0, 0.85, 0.3) * (scBright + scGlow);

    // ─── Burn flashes ──────────────────────────────────────────────────
    // Flash at departure (phase ~1.0) and arrival (phase ~2.0)
    float flashDep = smoothstep(0.15, 0.0, abs(totalPhase - 1.0));
    float flashArr = smoothstep(0.15, 0.0, abs(totalPhase - 2.0));

    if (flashDep > 0.01) {
      vec2 burnPos = vec2(innerR, 0.0); // departure point
      float burnDist = length(uv - burnPos);
      float burnGlow = exp(-burnDist * burnDist / 0.002) * flashDep;
      col += vec3(1.0, 0.3, 0.2) * burnGlow * 2.0;
    }

    if (flashArr > 0.01) {
      vec2 burnPos = vec2(-outerR, 0.0); // arrival point
      float burnDist = length(uv - burnPos);
      float burnGlow = exp(-burnDist * burnDist / 0.003) * flashArr;
      col += vec3(1.0, 0.3, 0.2) * burnGlow * 2.0;
    }

    // ─── Burn point markers (small dots) ────────────────────────────────
    float dep1Dist = length(uv - vec2(innerR, 0.0));
    float dep1Dot = smoothstep(0.008, 0.003, dep1Dist);
    col += vec3(0.9, 0.3, 0.3) * dep1Dot * 0.5;

    float arr1Dist = length(uv - vec2(-outerR, 0.0));
    float arr1Dot = smoothstep(0.008, 0.003, arr1Dist);
    col += vec3(0.9, 0.3, 0.3) * arr1Dot * 0.5;

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface Props {
  departOrbit: number;
  destOrbit: number;
}

export default function TransferShader({ departOrbit, destOrbit }: Props) {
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
        uDepartOrbit: { value: departOrbit },
        uDestOrbit: { value: destOrbit },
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
      materialRef.current.uniforms.uDepartOrbit.value = departOrbit;
    }
  }, [departOrbit]);

  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uDestOrbit.value = destOrbit;
    }
  }, [destOrbit]);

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
