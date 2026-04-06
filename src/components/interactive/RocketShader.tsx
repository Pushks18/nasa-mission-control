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
  uniform float uExhaustVelocity;
  uniform float uPropellantFraction;
  uniform float uDeltaV;
  uniform float uTime;
  uniform float uCamRotX;
  uniform float uCamRotY;
  uniform float uCamDist;

  #define PI 3.1415926535

  // ─── Noise ────────────────────────────────────────────────────────────────
  float hash(float n) { return fract(sin(n) * 43758.5453123); }
  float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  float noise2(vec2 x) {
    vec2 p = floor(x);
    vec2 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    float n = p.x + p.y * 157.0;
    return mix(mix(hash(n), hash(n + 1.0), f.x),
               mix(hash(n + 157.0), hash(n + 158.0), f.x), f.y);
  }

  float fbm2(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise2(p);
      p *= 2.0;
      a *= 0.5;
    }
    return v;
  }

  // ─── SDF: Rocket shape ────────────────────────────────────────────────────
  // Capsule SDF (vertical)
  float sdCapsule(vec2 p, vec2 a, vec2 b, float r) {
    vec2 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    return length(pa - ba * h) - r;
  }

  // Rounded box SDF
  float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 d = abs(p) - b;
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
  }

  // Triangle SDF (nose cone)
  float sdTriangle(vec2 p, vec2 a, vec2 b, vec2 c) {
    vec2 e0 = b - a, e1 = c - b, e2 = a - c;
    vec2 v0 = p - a, v1 = p - b, v2 = p - c;
    vec2 pq0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0);
    vec2 pq1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0);
    vec2 pq2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);
    float s = sign(e0.x * e2.y - e0.y * e2.x);
    vec2 d = min(min(vec2(dot(pq0, pq0), s * (v0.x * e0.y - v0.y * e0.x)),
                     vec2(dot(pq1, pq1), s * (v1.x * e1.y - v1.y * e1.x))),
                     vec2(dot(pq2, pq2), s * (v2.x * e2.y - v2.y * e2.x)));
    return -sqrt(d.x) * sign(d.y);
  }

  // Combined rocket SDF
  float rocketSDF(vec2 p) {
    // Body: tall rounded rectangle
    float body = sdRoundBox(p - vec2(0.0, 0.05), vec2(0.06, 0.2), 0.01);

    // Nose cone
    float nose = sdTriangle(p,
      vec2(-0.07, 0.25),
      vec2(0.0, 0.42),
      vec2(0.07, 0.25));

    // Nozzle (small trapezoid at bottom)
    float nozzle = sdRoundBox(p - vec2(0.0, -0.19), vec2(0.04, 0.03), 0.005);

    // Fins
    float finL = sdTriangle(p,
      vec2(-0.07, -0.15),
      vec2(-0.07, -0.05),
      vec2(-0.14, -0.18));
    float finR = sdTriangle(p,
      vec2(0.07, -0.15),
      vec2(0.07, -0.05),
      vec2(0.14, -0.18));

    float d = min(body, nose);
    d = min(d, nozzle);
    d = min(d, finL);
    d = min(d, finR);
    return d;
  }

  void main() {
    vec2 uv = (vUv - 0.5) * 2.0;
    uv.x *= uResolution.x / uResolution.y;

    // Apply camera rotation as a 2D view offset + slight perspective tilt
    float cosY = cos(uCamRotY);
    float sinY = sin(uCamRotY);
    float cosX = cos(uCamRotX - 0.15); // offset from default
    vec2 rotatedUv = vec2(
      uv.x * cosY - uv.y * sinY * 0.15,
      uv.y * (1.0 + cosX * 0.1) + uv.x * sinY * 0.15
    );
    // Scale by zoom (default uCamDist=3.0 maps to 1.0 scale)
    float zoomScale = 3.0 / uCamDist;
    rotatedUv *= zoomScale;
    uv = rotatedUv;

    vec3 col = vec3(0.0);

    // ─── Background: space gradient ───────────────────────────────────────
    float skyGrad = smoothstep(-1.0, 1.0, uv.y);
    vec3 spaceCol = mix(
      vec3(0.02, 0.04, 0.12),  // Bottom: slight atmosphere blue
      vec3(0.01, 0.01, 0.03),  // Top: deep space
      skyGrad
    );
    col = spaceCol;

    // Thin atmospheric band at bottom
    float atmosBand = smoothstep(-0.7, -1.0, uv.y);
    col += vec3(0.05, 0.1, 0.25) * atmosBand;

    // Stars in upper region
    float starNoise = pow(hash2(floor(uv * 150.0)), 20.0) * 2.0;
    col += vec3(starNoise) * smoothstep(-0.3, 0.2, uv.y);

    // ─── Rocket silhouette ────────────────────────────────────────────────
    float d = rocketSDF(uv);

    // Metallic body
    float bodyMask = smoothstep(0.002, -0.002, d);

    // Edge highlight
    float edge = smoothstep(0.01, 0.0, abs(d)) * 0.5;

    // Body color: dark metallic gray with slight gradient
    vec3 bodyColor = mix(vec3(0.18, 0.2, 0.22), vec3(0.28, 0.3, 0.32), uv.y * 0.5 + 0.5);

    // Nose cone tint (red at top)
    float noseMask = smoothstep(0.25, 0.35, uv.y) * step(0.0, -d);
    bodyColor = mix(bodyColor, vec3(0.7, 0.15, 0.1), noseMask);

    // ─── Staging bands ──────────────────────────────────────────────────
    // Propellant section from bottom of body to propellantFraction up
    float bodyBottom = -0.15;
    float bodyTop = 0.25;
    float bodyHeight = bodyTop - bodyBottom;
    float fillLine = bodyBottom + bodyHeight * (uPropellantFraction / 100.0);

    // Staging band lines
    float bandCount = 5.0;
    for (float i = 1.0; i < 6.0; i += 1.0) {
      float bandY = bodyBottom + (bodyHeight * i / (bandCount + 1.0));
      float bandDist = abs(uv.y - bandY);
      float bandLine = smoothstep(0.003, 0.001, bandDist);
      if (d < 0.0) {
        bodyColor = mix(bodyColor, vec3(0.1, 0.1, 0.12), bandLine * 0.6);
      }
    }

    // Propellant fill color
    if (d < 0.0 && uv.y < fillLine && uv.y > bodyBottom) {
      float fillAlpha = smoothstep(bodyBottom, bodyBottom + 0.02, uv.y);
      bodyColor = mix(bodyColor, vec3(0.85, 0.45, 0.1), 0.4 * fillAlpha);
    }

    // Empty (depleted) section: darker
    if (d < 0.0 && uv.y >= fillLine && uv.y < bodyTop - 0.06) {
      bodyColor *= 0.6;
    }

    col = mix(col, bodyColor, bodyMask);
    col += vec3(0.5, 0.6, 0.7) * edge;

    // ─── Exhaust plume ──────────────────────────────────────────────────
    float nozzleY = -0.22;
    float exVel = uExhaustVelocity; // 1-50 km/s

    // Plume length and width scale with exhaust velocity
    float plumeLength = 0.15 + (exVel / 50.0) * 0.55;
    float plumeWidth = 0.03 + (exVel / 50.0) * 0.04;

    // Plume shape: cone expanding downward from nozzle
    float py = nozzleY - uv.y;  // distance below nozzle
    if (py > 0.0 && py < plumeLength) {
      float t = py / plumeLength;
      float coneWidth = plumeWidth + t * 0.08;

      // Turbulence noise
      float turbX = uv.x + fbm2(vec2(uv.x * 15.0, uv.y * 8.0 - uTime * 4.0)) * 0.03;
      float turbDist = abs(turbX) / coneWidth;

      if (turbDist < 1.0) {
        float plumeMask = (1.0 - turbDist) * (1.0 - t);

        // Color gradient: white core -> orange -> red -> transparent
        vec3 plumeColor;
        if (turbDist < 0.2) {
          plumeColor = vec3(1.0, 0.95, 0.85); // White-hot core
        } else if (turbDist < 0.5) {
          float ct = (turbDist - 0.2) / 0.3;
          plumeColor = mix(vec3(1.0, 0.95, 0.85), vec3(1.0, 0.55, 0.1), ct);
        } else {
          float ct = (turbDist - 0.5) / 0.5;
          plumeColor = mix(vec3(1.0, 0.55, 0.1), vec3(0.8, 0.15, 0.05), ct);
        }

        // Intensity scales with exhaust velocity
        float intensity = plumeMask * (0.5 + exVel / 50.0 * 0.5);
        col += plumeColor * intensity;
      }
    }

    // ─── Particle sparks in exhaust ─────────────────────────────────────
    for (float i = 0.0; i < 20.0; i++) {
      float seed = i * 7.31;
      float sparkLife = fract(uTime * 0.8 + hash(seed));
      float sparkX = (hash(seed + 1.0) - 0.5) * 0.12;
      float sparkY = nozzleY - sparkLife * plumeLength * 1.2;
      sparkX += sin(sparkLife * 10.0 + seed) * 0.02;

      vec2 sparkPos = vec2(sparkX, sparkY);
      float sparkDist = length(uv - sparkPos);
      float sparkBright = smoothstep(0.008, 0.001, sparkDist) * (1.0 - sparkLife);

      col += vec3(1.0, 0.7, 0.2) * sparkBright * 0.6;
    }

    // ─── Nozzle glow ────────────────────────────────────────────────────
    float nozzleDist = length(uv - vec2(0.0, nozzleY));
    float nozzleGlow = exp(-nozzleDist * nozzleDist / 0.002) * 0.4 * (0.5 + exVel / 100.0);
    col += vec3(1.0, 0.6, 0.2) * nozzleGlow;

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface Props {
  exhaustVelocity: number;
  propellantFraction: number;
  deltaV: number;
}

export default function RocketShader({ exhaustVelocity, propellantFraction, deltaV }: Props) {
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
        uExhaustVelocity: { value: exhaustVelocity },
        uPropellantFraction: { value: propellantFraction },
        uDeltaV: { value: deltaV },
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
      materialRef.current.uniforms.uExhaustVelocity.value = exhaustVelocity;
    }
  }, [exhaustVelocity]);

  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uPropellantFraction.value = propellantFraction;
    }
  }, [propellantFraction]);

  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uDeltaV.value = deltaV;
    }
  }, [deltaV]);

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
