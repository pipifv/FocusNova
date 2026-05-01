"use client";
import { useState, useMemo, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useProjectStore } from "@/stores/project-store";
import { computePlanetState } from "@/lib/planet-utils";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { Planet } from "./Planet";
import { OrbitStars } from "./OrbitStars";
import { StarField } from "./StarField";
import { PlanetDetailPanel } from "./PlanetDetailPanel";
import { PLANET_PRESETS } from "@/constants/planet-presets";
import type { ProjectRow, PlanetComputedState } from "@/types";

export function GalaxyScene() {
  const { projects } = useProjectStore();
  const [selectedProject, setSelectedProject] = useState<ProjectRow | null>(null);
  const isMobile = useMediaQuery("(max-width: 767px)");

  const topProjects = useMemo(() =>
    projects.filter(p => !p.deletedAt && !p.parentId),
    [projects]
  );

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
          <span className="text-6xl">🌌</span>
          <p className="text-slate-400 mt-4">创建项目后，这里会出现你的专注星球</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <Canvas
        camera={{ position: [0, 8, 20], fov: 50 }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.3} />
        <pointLight position={[0, 20, 20]} intensity={1} />
        <StarField />
        {topProjects.map((project, index) => {
          const angle = index * 0.8;
          const radius = 3 + index * 1.5;
          const x = Math.cos(angle) * radius;
          const z = Math.sin(angle) * radius;
          const preset = PLANET_PRESETS.find(p => p.id === project.planetPreset) ?? PLANET_PRESETS[0];
          const state = computePlanetState(project.totalFocusSeconds);

          return (
            <group key={project.id}>
              <Planet
                state={state}
                presetColor={preset.baseColor}
                planetColor={project.color}
                isArchived={project.isArchived}
                onClick={() => handlePlanetClick(project)}
                position={[x, 0, z]}
              />
              <OrbitStars
                count={isMobile ? Math.min(state.starCount, 50) : state.starCount}
                planetRadius={state.radius}
                planetColor={project.color}
              />
            </group>
          );
        })}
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
