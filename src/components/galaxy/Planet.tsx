"use client";
import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PlanetComputedState } from "@/types";

interface PlanetProps {
  state: PlanetComputedState;
  presetColor: string;
  planetColor: string;
  isArchived: boolean;
  onClick: () => void;
  position: [number, number, number];
}

export function Planet({ state, presetColor, planetColor, isArchived, onClick, position }: PlanetProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  const material = useMemo(() => new THREE.MeshStandardMaterial({
    color: state.level.level >= 2 ? planetColor : presetColor,
    roughness: state.level.level <= 1 ? 0.9 : Math.max(0.1, 0.5 - state.level.level * 0.08),
    metalness: 0.1,
    transparent: isArchived,
    opacity: isArchived ? 0.4 : 1,
  }), [state.level.level, planetColor, presetColor, isArchived]);

  useFrame((_, delta) => {
    if (meshRef.current) meshRef.current.rotation.y += delta * 0.1;
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.05;
  });

  const segments = state.radius < 1.5 ? 32 : 64;

  return (
    <group ref={groupRef} position={position}>
      {state.level.level >= 3 && (
        <mesh>
          <sphereGeometry args={[state.radius * 1.15, 32, 32]} />
          <meshBasicMaterial color={planetColor} transparent opacity={0.15} />
        </mesh>
      )}
      <mesh ref={meshRef} onClick={onClick} material={material}>
        <sphereGeometry args={[state.radius, segments, segments]} />
      </mesh>
      {state.level.level >= 5 && (
        <mesh rotation={[Math.PI / 2.5, 0, 0]}>
          <ringGeometry args={[state.radius * 1.3, state.radius * 1.6, 64]} />
          <meshBasicMaterial color={planetColor} transparent opacity={0.4} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}
