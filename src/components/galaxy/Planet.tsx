"use client";
import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { generateNoiseTexture } from "@/lib/noise-texture";
import type { PlanetComputedState } from "@/types";

/* Fresnel glow shader */
const fresnelVertex = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vPosition = worldPos.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fresnelFragment = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform vec3 uCameraPos;
  void main() {
    vec3 viewDir = normalize(uCameraPos - vPosition);
    float fresnel = 1.0 - abs(dot(viewDir, vNormal));
    fresnel = pow(fresnel, 2.5);
    float alpha = fresnel * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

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
  const fresnelRef = useRef<THREE.ShaderMaterial>(null);

  const level = state.level.level;

  const noiseTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = generateNoiseTexture(256, planetColor, 8);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }, [planetColor]);

  const roughness = Math.max(0.1, 0.7 - level * 0.1);

  const material = useMemo(() => new THREE.MeshStandardMaterial({
    color: level >= 2 ? planetColor : presetColor,
    roughness,
    metalness: 0.1,
    map: level >= 1 ? noiseTexture : null,
    emissive: new THREE.Color(planetColor),
    emissiveIntensity: 0.05 + level * 0.02,
    transparent: isArchived,
    opacity: isArchived ? 0.4 : 1,
  }), [level, planetColor, presetColor, isArchived, noiseTexture, roughness]);

  // Rebuild when level changes
  useEffect(() => {
    if (material) {
      material.color.set(level >= 2 ? planetColor : presetColor);
      material.roughness = roughness;
      material.emissiveIntensity = 0.05 + level * 0.02;
    }
  }, [material, level, planetColor, presetColor, roughness]);

  useFrame(({ camera }, delta) => {
    if (meshRef.current) meshRef.current.rotation.y += delta * 0.1;
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.05;

    // Update Fresnel camera position uniform
    if (fresnelRef.current) {
      fresnelRef.current.uniforms.uCameraPos.value.copy(camera.position);
    }
  });

  const segments = state.radius < 1.5 ? 32 : 64;

  return (
    <group ref={groupRef} position={position}>
      {/* Atmosphere halo (Lv.3+) */}
      {level >= 3 && (
        <>
          {/* Soft inner glow sphere */}
          <mesh>
            <sphereGeometry args={[state.radius * 1.08, 32, 32]} />
            <shaderMaterial
              ref={fresnelRef}
              vertexShader={fresnelVertex}
              fragmentShader={fresnelFragment}
              uniforms={{
                uColor: { value: new THREE.Color(planetColor) },
                uOpacity: { value: 0.12 + level * 0.02 },
                uCameraPos: { value: new THREE.Vector3() },
              }}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          {/* Outer atmosphere */}
          <mesh>
            <sphereGeometry args={[state.radius * 1.15, 32, 32]} />
            <meshBasicMaterial color={planetColor} transparent opacity={0.08} depthWrite={false} />
          </mesh>
        </>
      )}

      {/* Main planet */}
      <mesh ref={meshRef} onClick={onClick} material={material}>
        <sphereGeometry args={[state.radius, segments, segments]} />
      </mesh>

      {/* Rings (Lv.5+) */}
      {level >= 5 && (
        <mesh rotation={[Math.PI / 2.5, 0, 0]}>
          <ringGeometry args={[state.radius * 1.3, state.radius * 1.6, 64]} />
          <meshBasicMaterial color={planetColor} transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}
