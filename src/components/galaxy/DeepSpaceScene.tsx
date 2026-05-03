"use client";
import { useRef, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const STAR_VERTEX = `
  attribute float size;
  attribute float random;
  varying float vRandom;
  varying float vSize;
  uniform float uTime;
  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * (300.0 / -mvPosition.z);
    gl_PointSize = clamp(gl_PointSize, 1.0, 8.0);
    gl_Position = projectionMatrix * mvPosition;
    vRandom = random;
    vSize = size;
  }
`;

const STAR_FRAGMENT = `
  varying float vRandom;
  varying float vSize;
  uniform float uTime;
  void main() {
    float r = length(gl_PointCoord - vec2(0.5));
    if (r > 0.5) discard;
    float glow = 1.0 - smoothstep(0.0, 0.5, r);
    float twinkle = 0.7 + 0.3 * sin(uTime * 2.0 + vRandom * 10.0);
    float feather = pow(1.0 - r * 2.0, 1.5);
    float alpha = glow * twinkle * feather * 0.9;
    gl_FragColor = vec4(1.0, 1.0, 1.0, alpha);
  }
`;

const NEBULA_VERTEX = `
  varying vec2 vUv;
  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = 600.0 * (100.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
    vUv = position.xy;
  }
`;

const NEBULA_FRAGMENT = `
  varying vec2 vUv;
  uniform float uTime;
  void main() {
    float r = length(gl_PointCoord - vec2(0.5));
    if (r > 0.5) discard;
    float glow = pow(1.0 - r * 2.0, 2.0);
    float alpha = glow * 0.08;
    gl_FragColor = vec4(0.4, 0.35, 0.55, alpha);
  }
`;

function StarField() {
  const meshRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const { positions, sizes, randoms } = useMemo(() => {
    const count = 15000;
    const pos = new Float32Array(count * 3);
    const sz = new Float32Array(count);
    const rnd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = 400 + Math.random() * 2600;
      pos[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
      pos[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * radius;
      pos[i * 3 + 2] = Math.cos(phi) * radius;
      sz[i] = 0.5 + Math.random() * 2.5;
      rnd[i] = Math.random();
    }
    return { positions: pos, sizes: sz, randoms: rnd };
  }, []);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.005;
    }
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value += delta;
    }
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-size" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-random" args={[randoms, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={STAR_VERTEX}
        fragmentShader={STAR_FRAGMENT}
        uniforms={{ uTime: { value: 0 } }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function NebulaField() {
  const meshRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const positions = useMemo(() => {
    const count = 100;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.PI / 2 + (Math.random() - 0.5) * 1.5;
      const radius = 800 + Math.random() * 1700;
      pos[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
      pos[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * radius;
      pos[i * 3 + 2] = Math.cos(phi) * radius;
    }
    return pos;
  }, []);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.003;
    }
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value += delta;
    }
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={NEBULA_VERTEX}
        fragmentShader={NEBULA_FRAGMENT}
        uniforms={{ uTime: { value: 0 } }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function DistantPlanet({ position: pos, radius, color1, color2, atmosphereSize }: {
  position: [number, number, number];
  radius: number;
  color1: string;
  color2: string;
  atmosphereSize: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.1;
  });

  return (
    <group ref={groupRef} position={pos}>
      <mesh>
        <sphereGeometry args={[radius, 32, 32]} />
        <meshStandardMaterial color={color1} roughness={0.8} metalness={0.1} />
      </mesh>
      <mesh>
        <sphereGeometry args={[radius + atmosphereSize, 32, 32]} />
        <meshBasicMaterial color={color2} transparent opacity={0.08} side={THREE.BackSide} />
      </mesh>
    </group>
  );
}

export function DeepSpaceScene() {
  return (
    <>
      <fog attach="fog" args={[0x020202, 0.00015]} />
      <StarField />
      <NebulaField />
      <DistantPlanet position={[-300, 120, -450]} radius={10} color1="#b33a00" color2="#d16830" atmosphereSize={0.3} />
      <DistantPlanet position={[380, -100, -600]} radius={14} color1="#001e4d" color2="#4488cc" atmosphereSize={0.6} />
      <DistantPlanet position={[-180, -220, -350]} radius={6} color1="#555555" color2="#999999" atmosphereSize={0.1} />
    </>
  );
}
