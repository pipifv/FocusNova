"use client";
import { useState, useMemo, useCallback, useRef, useEffect, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useProjectStore } from "@/stores/project-store";
import { computePlanetState } from "@/lib/planet-utils";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { Planet } from "./Planet";
import { OrbitStars } from "./OrbitStars";
import { StarField } from "./StarField";
import { PlanetDetailPanel } from "./PlanetDetailPanel";
import { DeepSpaceScene } from "./DeepSpaceScene";
import { PLANET_PRESETS } from "@/constants/planet-presets";
import * as THREE from "three";
import type { ProjectRow, PlanetComputedState } from "@/types";

function DeepSpaceWrapper() {
  return (
    <Suspense fallback={null}>
      <DeepSpaceScene />
    </Suspense>
  );
}

/* ── Anti-collision placement ─────────────────────── */

interface PlanetPlacement {
  id: string;
  position: THREE.Vector3;
  state: PlanetComputedState;
  project: ProjectRow;
}

function computePlacements(projects: ProjectRow[]): PlanetPlacement[] {
  const placements: PlanetPlacement[] = [];

  for (let i = 0; i < projects.length; i++) {
    const project = projects[i];
    const state = computePlanetState(project.totalFocusSeconds);
    const maxOrbit = state.radius * 2.3;
    const planetCount = projects.length;

    if (i === 0) {
      placements.push({
        id: project.id,
        position: new THREE.Vector3(0, 0, 0),
        state,
        project,
      });
      continue;
    }

    // Try to find a position that satisfies anti-collision constraints
    let bestPos: THREE.Vector3 | null = null;
    let bestScore = -Infinity;

    // Search spiral arms for valid position
    for (let attempt = 0; attempt < 200; attempt++) {
      const spreadAngle = (attempt * 0.618033988749895 * Math.PI * 2); // golden angle
      const baseRadius = 4 + attempt * 0.4;
      const armOffset = (attempt % 3) * (Math.PI * 2) / 3;

      const angle = spreadAngle + armOffset;
      const radius = baseRadius;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = (Math.random() - 0.5) * 1.5;

      const candidate = new THREE.Vector3(x, y, z);

      let valid = true;
      let minScore = Infinity;

      for (const placed of placements) {
        const placedMaxOrbit = placed.state.radius * 2.3;
        const d = candidate.distanceTo(placed.position);
        const minD = (maxOrbit + placedMaxOrbit) * 1.1;
        const maxD = (maxOrbit + placedMaxOrbit) * 3.0;

        if (d < minD) { valid = false; break; }

        // Score prefers distances closer to the ideal middle
        const idealD = (minD + maxD) / 2;
        const score = 1 - Math.abs(d - idealD) / idealD;
        if (score < minScore) minScore = score;
      }

      if (valid && minScore > bestScore) {
        bestScore = minScore;
        bestPos = candidate.clone();
      }
    }

    // Fallback: place at safe distance in growing spiral
    if (!bestPos) {
      const angle = i * 2.4;
      const radius = 5 + i * 2;
      bestPos = new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    }

    placements.push({
      id: project.id,
      position: bestPos,
      state,
      project,
    });
  }

  return placements;
}

/* ── Animated planet wrapper ──────────────────────── */

function AnimatedPlanetGroup({
  placement,
  isMobile,
  onPlanetClick,
}: {
  placement: PlanetPlacement;
  isMobile: boolean;
  onPlanetClick: (p: ProjectRow) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const targetPos = useRef(placement.position.clone());
  const currentPos = useRef(placement.position.clone());

  // Update target when placement changes
  useEffect(() => {
    targetPos.current.copy(placement.position);
  }, [placement.position.x, placement.position.y, placement.position.z]);

  // Smooth animation toward target
  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const lerpFactor = 1 - Math.exp(-3 * delta); // smooth damping
    currentPos.current.lerp(targetPos.current, lerpFactor);
    groupRef.current.position.copy(currentPos.current);
  });

  const preset = PLANET_PRESETS.find(p => p.id === placement.project.planetPreset) ?? PLANET_PRESETS[0];

  return (
    <group ref={groupRef} position={[placement.position.x, placement.position.y, placement.position.z]}>
      <Planet
        state={placement.state}
        presetColor={preset.baseColor}
        planetColor={placement.project.color}
        isArchived={placement.project.isArchived}
        onClick={() => onPlanetClick(placement.project)}
        position={[0, 0, 0]}
      />
      <OrbitStars
        count={isMobile ? Math.min(placement.state.starCount, 50) : placement.state.starCount}
        planetRadius={placement.state.radius}
        planetColor={placement.project.color}
      />
    </group>
  );
}

/* ── Main scene ───────────────────────────────────── */

export function GalaxyScene() {
  const { projects } = useProjectStore();
  const [selectedProject, setSelectedProject] = useState<ProjectRow | null>(null);
  const isMobile = useMediaQuery("(max-width: 767px)");

  const topProjects = useMemo(() =>
    projects.filter(p => !p.deletedAt && !p.parentId),
    [projects]
  );

  const placements = useMemo(() => computePlacements(topProjects), [topProjects]);

  const handlePlanetClick = useCallback((project: ProjectRow) => {
    setSelectedProject(prev => prev?.id === project.id ? null : project);
  }, []);

  const selectedState = useMemo<PlanetComputedState | null>(() => {
    if (!selectedProject) return null;
    return computePlanetState(selectedProject.totalFocusSeconds);
  }, [selectedProject]);

  if (topProjects.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#6B6880" strokeWidth="1" className="mx-auto mb-4">
            <path d="M12 2a10 10 0 100 20 10 10 0 000-20z M7 7h10 M7 12h10 M7 17h5" />
          </svg>
          <p className="text-[#6B6880] mt-4">创建项目后，这里会出现你的专注星球</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <Canvas
        camera={{ position: [0, 8, 20], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
      >
        <DeepSpaceWrapper />
        <ambientLight intensity={0.3} />
        <pointLight position={[0, 20, 20]} intensity={1} />
        <StarField />

        {placements.map((placement) => (
          <AnimatedPlanetGroup
            key={placement.id}
            placement={placement}
            isMobile={isMobile}
            onPlanetClick={handlePlanetClick}
          />
        ))}

        <OrbitControls
          enableDamping
          dampingFactor={0.1}
          minDistance={5}
          maxDistance={40}
        />
      </Canvas>

      <PlanetDetailPanel
        project={selectedProject}
        planetState={selectedState}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}

export default GalaxyScene;
