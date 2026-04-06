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
  uniform float uMaxIter;
  uniform float uStepSize;

  #define MAX_ITERATIONS 200
  #define PI 3.1415926535897932384626433832795
  #define TAU 6.283185307179586476925286766559

  vec3 blackholePos = vec3(0.0, 0.0, 0.0);

  float innerDiskRadius = 2.5;
  float outerDiskRadius = 7.0;
  float diskTwist = 10.0;
  float flowRate = 0.6;

  // Hash and noise functions for FBM
  float hash(float n) {
    return fract(sin(n) * 753.5453123);
  }

  float noise(vec3 x) {
    vec3 p = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    float n = p.x + p.y * 157.0 + 113.0 * p.z;
    return mix(mix(mix(hash(n + 0.0), hash(n + 1.0), f.x),
        mix(hash(n + 157.0), hash(n + 158.0), f.x), f.y),
        mix(mix(hash(n + 113.0), hash(n + 114.0), f.x),
        mix(hash(n + 270.0), hash(n + 271.0), f.x), f.y), f.z);
  }

  float fbm(vec3 pos, const int numOctaves, const float iterScale, const float detail, const float weight) {
    float mul = weight;
    float add = 1.0 - 0.5 * mul;
    float t = noise(pos) * mul + add;
    for (int i = 1; i < numOctaves; ++i) {
      pos *= iterScale;
      mul = exp2(log2(weight) - float(i) / detail);
      add = 1.0 - 0.5 * mul;
      t *= noise(pos) * mul + add;
    }
    return t;
  }

  // Generate a simple procedural space background
  vec4 spaceBackground(vec3 dir) {
    // Base dark blue-black
    vec3 col = vec3(0.0, 0.0, 0.02);

    // Stars
    float stars = pow(noise(dir * 200.0), 20.0) * 2.0;
    col += vec3(stars);

    // Subtle nebula colors
    float n1 = noise(dir * 3.0 + vec3(0.0, 0.0, uTime * 0.01));
    float n2 = noise(dir * 5.0 + vec3(100.0));
    col += vec3(0.1, 0.0, 0.15) * smoothstep(0.4, 0.7, n1) * 0.3;
    col += vec3(0.0, 0.05, 0.2) * smoothstep(0.3, 0.6, n2) * 0.2;

    // More stars at different scales
    float stars2 = pow(noise(dir * 500.0), 25.0) * 1.5;
    col += vec3(stars2 * 0.8, stars2 * 0.9, stars2);

    return vec4(col, 1.0);
  }

  vec4 raytrace(vec3 rayDir, vec3 rayPos, vec3 camOrigin) {
    vec4 color = vec4(0.0, 0.0, 0.0, 1.0);
    vec4 diskColor = vec4(0.0);

    float h2 = pow(length(cross(rayPos, rayDir)), 2.0);

    float stepSize = uStepSize;

    for (int i = 0; i < MAX_ITERATIONS; i++) {
      if (float(i) >= uMaxIter) break;

      float dist = length(rayPos - blackholePos);

      // Event horizon check
      if (dist < 1.0) {
        return vec4(0.0, 0.0, 0.0, 1.0);
      }

      // Schwarzschild metric - gravitational lensing
      rayDir += -1.5 * h2 * rayPos / pow(pow(dist, 2.0), 2.5) * stepSize;

      vec3 steppedRayPos = rayPos + rayDir * stepSize;

      // Varying disk depth using FBM
      float depth = pow(stepSize, 3.0) + fbm(rayPos, 5, 10.0, 1.8, 10.5) * 0.05;

      // Accretion disk check
      if (dist > innerDiskRadius && dist < outerDiskRadius && rayPos.y * steppedRayPos.y < depth) {
        // Doppler shift
        vec3 shiftVector = 0.6 * cross(normalize(steppedRayPos), vec3(0.0, 1.0, 0.0));
        float velocity = dot(rayDir, shiftVector);
        float dopplerShift = sqrt((1.0 - velocity) / (1.0 + velocity));

        // Gravitational redshift
        float gravitationalShift = sqrt((1.0 - 2.0 / dist) / (1.0 - 2.0 / length(camOrigin)));

        // Disk density with FBM rings
        float diskDensity = 1.0 - length(steppedRayPos / vec3(outerDiskRadius, 1.0, outerDiskRadius));
        diskDensity *= smoothstep(innerDiskRadius, innerDiskRadius + 1.0, dist);

        // FBM ring variation
        float deltaDiskRadius = outerDiskRadius - innerDiskRadius;
        float diskDist = dist - innerDiskRadius;
        vec3 uvw = vec3(
          (atan(steppedRayPos.z, abs(steppedRayPos.x)) / TAU) - (diskTwist / sqrt(dist)) + uTime * 0.1,
          pow(diskDist / deltaDiskRadius, 2.0) + ((flowRate / TAU) / deltaDiskRadius),
          steppedRayPos.y * 0.5 + 0.5
        ) / 2.0;
        float densityVariation = fbm(2.0 * uvw, 5, 2.0, 1.0, 1.0);

        diskDensity *= inversesqrt(dist) * densityVariation;

        float opticalDepth = stepSize * 50.0 * diskDensity;

        // Disk color: hot inner (white/blue) to cool outer (red/orange)
        float t = (dist - innerDiskRadius) / (outerDiskRadius - innerDiskRadius);
        vec3 hotColor = vec3(1.0, 0.9, 0.8);  // inner - white/yellow
        vec3 coolColor = vec3(0.8, 0.3, 0.1);  // outer - red/orange
        vec3 baseColor = mix(hotColor, coolColor, t);

        vec3 finalDiskColor = baseColor * dopplerShift * gravitationalShift * opticalDepth;

        return vec4(finalDiskColor, 1.0);
      }

      rayPos = steppedRayPos;
    }

    // Ray escaped - sample background
    color = spaceBackground(normalize(rayDir));
    return color;
  }

  void main() {
    vec2 uv = (vUv - 0.5) * 2.0 * vec2(uResolution.x / uResolution.y, 1.0);

    // Scale based on mass (visual effect)
    float massScale = uMass / 10.0;
    innerDiskRadius = 2.5 * massScale;
    outerDiskRadius = 7.0 * massScale;

    // Camera position from rotation uniforms
    float camDist = uCamDist;
    vec3 camPos = vec3(
      camDist * sin(uCamRotY) * cos(uCamRotX),
      camDist * sin(uCamRotX),
      -camDist * cos(uCamRotY) * cos(uCamRotX)
    );

    // Compute a look-at direction
    vec3 forward = normalize(blackholePos - camPos);
    vec3 right = normalize(cross(forward, vec3(0.0, 1.0, 0.0)));
    vec3 up = cross(right, forward);

    vec3 rayDir = normalize(forward + uv.x * right + uv.y * up);
    vec3 rayPos = camPos;

    gl_FragColor = raytrace(rayDir, rayPos, camPos);
  }
`;

interface Props {
  mass: number;
}

export default function BlackHoleShader({ mass }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const animFrameRef = useRef<number>(0);

  const [isDragging, setIsDragging] = useState(false);
  const [rotation, setRotation] = useState({ x: 0.2, y: 0 });
  const [zoom, setZoom] = useState(10);
  const [interacting, setInteracting] = useState(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const debounceRef = useRef<number>(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 1;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(1);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Create fullscreen quad
    const fovRadians = (camera.fov * Math.PI) / 180;
    const yFov = camera.position.z * Math.tan(fovRadians / 2) * 2;
    const geometry = new THREE.PlaneGeometry(yFov * camera.aspect, yFov);

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uResolution: { value: new THREE.Vector2(width, height) },
        uMass: { value: mass },
        uTime: { value: 0 },
        uCamRotX: { value: 0.2 },
        uCamRotY: { value: 0 },
        uCamDist: { value: 10 },
        uMaxIter: { value: 200 },
        uStepSize: { value: 0.1 },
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

  // Update mass uniform when prop changes
  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uMass.value = mass;
    }
  }, [mass]);

  // Update camera rotation uniforms
  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uCamRotX.value = rotation.x;
      materialRef.current.uniforms.uCamRotY.value = rotation.y;
    }
  }, [rotation]);

  // Update zoom uniform
  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uCamDist.value = zoom;
    }
  }, [zoom]);

  // Adaptive quality: reduce iterations and increase step size during interaction
  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uMaxIter.value = interacting ? 80 : 200;
      materialRef.current.uniforms.uStepSize.value = interacting ? 0.18 : 0.1;
    }
  }, [interacting]);

  // Lower resolution during drag for better performance
  useEffect(() => {
    if (rendererRef.current && containerRef.current) {
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      const scale = interacting ? 0.6 : 1.0;
      rendererRef.current.setSize(w * scale, h * scale);
      rendererRef.current.domElement.style.width = w + 'px';
      rendererRef.current.domElement.style.height = h + 'px';
      if (materialRef.current) {
        materialRef.current.uniforms.uResolution.value.set(w * scale, h * scale);
      }
    }
  }, [interacting]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
      <div
        ref={containerRef}
        onMouseDown={(e) => {
          setIsDragging(true);
          setInteracting(true);
          clearTimeout(debounceRef.current);
          lastMouse.current = { x: e.clientX, y: e.clientY };
        }}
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
        onMouseUp={() => {
          setIsDragging(false);
          clearTimeout(debounceRef.current);
          debounceRef.current = window.setTimeout(() => setInteracting(false), 500);
        }}
        onMouseLeave={() => {
          setIsDragging(false);
          clearTimeout(debounceRef.current);
          debounceRef.current = window.setTimeout(() => setInteracting(false), 500);
        }}
        onWheel={(e) => {
          e.preventDefault();
          setZoom(prev => Math.max(4, Math.min(20, prev + e.deltaY * 0.01)));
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
        Click and drag to orbit &bull; Scroll to zoom
      </p>
    </div>
  );
}
