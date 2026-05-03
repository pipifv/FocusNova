"use client";
import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface OrbitStarsProps {
  count: number;
  planetRadius: number;
  planetColor: string;
}

/* ── Constants ──────────────────────────────────── */
const GOLDEN_ANGLE = 137.5 * (Math.PI / 180); // ~2.39996 rad
const RING_INNER = 1.2;
const RING_OUTER = 2.2;
const NUM_LAYERS = 5;
const BASE_SPEED = 0.3;
const SPEED_DECAY = 0.1; // per layer

/* ── Mulberry32 deterministic PRNG ──────────────── */
function seededRandom(seed: number): number {
  let t = (seed ^ 0x9e3779b9) >>> 0;
  t = Math.imul(t ^ (t >>> 15), 0x85ebca6b);
  t = Math.imul(t ^ (t >>> 13), 0xc2b2ae35);
  t = (t ^ (t >>> 16)) >>> 0;
  return t / 0xffffffff;
}

/* ── HSL helpers ────────────────────────────────── */
function hexToHSL(hex: string): { h: number; s: number; l: number } {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  return { h: hsl.h * 360, s: hsl.s, l: hsl.l };
}

function hslToColor(h: number, s: number, l: number): THREE.Color {
  return new THREE.Color().setHSL(
    ((h % 360) + 360) % 360 / 360,
    THREE.MathUtils.clamp(s, 0, 1),
    THREE.MathUtils.clamp(l, 0.05, 0.95)
  );
}

interface StarParams {
  orbitRadius: number;
  speed: number;
  startAngle: number;
  yOffset: number;
  size: number;
  color: THREE.Color;
}

export function OrbitStars({ count, planetRadius, planetColor }: OrbitStarsProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const accumulatedTime = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const starParams = useMemo<StarParams[]>(() => {
    if (count <= 0) return [];

    const ringWidth = (planetRadius * RING_OUTER - planetRadius * RING_INNER) / NUM_LAYERS;
    const { h, s, l } = hexToHSL(planetColor);
    const params: StarParams[] = [];

    // Track how many stars are in each layer for golden-angle indexing
    const layerCounters = new Array(NUM_LAYERS).fill(0);

    for (let i = 0; i < count; i++) {
      const layer = i % NUM_LAYERS;
      const positionInLayer = layerCounters[layer];
      layerCounters[layer]++;

      // Ring boundaries
      const ringStart = planetRadius * RING_INNER + layer * ringWidth;
      const ringEnd = ringStart + ringWidth;

      // Radius perturbation within 80% of ring width (10% margin each side)
      const margin = ringWidth * 0.1;
      const usableWidth = ringWidth * 0.8;
      const radiusPerturb = seededRandom(i * 3 + 7) * usableWidth;
      const orbitRadius = ringStart + margin + radiusPerturb;

      // Golden angle distribution
      const startAngle = positionInLayer * GOLDEN_ANGLE;

      // Speed: inner faster, outer slower, with tiny variation
      const baseSpeed = BASE_SPEED * (1.0 - layer * SPEED_DECAY);
      const speedVariation = seededRandom(i * 7 + 13) * 0.04 - 0.02;
      const speed = Math.max(0.08, baseSpeed + speedVariation);

      // 3D Y offset (vertical ring thickness)
      const yOffset = seededRandom(i * 11 + 19) * ringWidth * 0.6 - ringWidth * 0.3;

      // Size gradient: inner larger, outer smaller
      const layerT = NUM_LAYERS > 1 ? layer / (NUM_LAYERS - 1) : 0;
      const baseSize = 0.085 - layerT * 0.035; // 0.085 inner → 0.05 outer
      const sizeVariation = seededRandom(i * 13 + 23) * 0.015;
      const size = Math.max(0.03, baseSize + sizeVariation);

      // Color: planet color with HSL variation
      // Every 3rd star in layer → warmer (+5° hue), every 5th → cooler (-5° hue)
      let hueShift = 0;
      if (positionInLayer % 3 === 0) hueShift += 5;
      if (positionInLayer % 5 === 0) hueShift -= 5;

      const lShift = seededRandom(i * 17 + 29) * 0.15 - 0.075;
      const sScale = 0.85 + seededRandom(i * 19 + 31) * 0.3;

      const starH = h + hueShift;
      const starS = s * sScale;
      const starL = l + lShift;

      const color = hslToColor(starH, starS, starL);

      params.push({
        orbitRadius,
        speed,
        startAngle,
        yOffset,
        size,
        color,
      });
    }

    return params;
  }, [count, planetRadius, planetColor]);

  // Set instance colors once (when count or params change)
  useEffect(() => {
    if (!meshRef.current || starParams.length === 0) return;
    for (let i = 0; i < starParams.length; i++) {
      meshRef.current.setColorAt(i, starParams[i].color);
    }
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [starParams]);

  // Animation: position + scale only (colors already set)
  useFrame((_, delta) => {
    if (!meshRef.current || starParams.length === 0 || count <= 0) return;
    accumulatedTime.current += delta;

    for (let i = 0; i < count; i++) {
      const p = starParams[i];
      const angle = p.startAngle + accumulatedTime.current * p.speed;

      const x = Math.cos(angle) * p.orbitRadius;
      const z = Math.sin(angle) * p.orbitRadius;

      dummy.position.set(x, p.yOffset, z);
      dummy.scale.setScalar(p.size);
      dummy.updateMatrix();

      meshRef.current.setMatrixAt(i, dummy.matrix);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (count <= 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial />
    </instancedMesh>
  );
}
