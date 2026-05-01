import { create } from "zustand";
import { projectRepo } from "@/lib/data-layer";
import type { ProjectRow } from "@/types";
import { getRandomColor } from "@/constants/color-palette";
import { getRandomIcon } from "@/constants/icon-library";
import { PLANET_PRESETS } from "@/constants/planet-presets";

interface ProjectState {
  projects: ProjectRow[]; isLoading: boolean;
  loadProjects: () => Promise<void>;
  createProject: (data: { name: string; description?: string; parentId?: string | null }) => Promise<string>;
  updateProject: (id: string, data: Partial<ProjectRow>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  restoreProject: (id: string) => Promise<void>;
  permanentDelete: (id: string) => Promise<void>;
  archiveProject: (id: string, archived: boolean) => Promise<void>;
  reorder: (items: { id: string; sortOrder: number }[]) => Promise<void>;
  addFocusTime: (projectId: string, seconds: number) => Promise<void>;
}

export const useProjectStore = create<ProjectState>()((set, get) => ({
  projects: [], isLoading: false,
  loadProjects: async () => { set({ isLoading: true }); set({ projects: await projectRepo.getAll(), isLoading: false }); },
  createProject: async (data) => {
    const color = getRandomColor(), icon = getRandomIcon();
    const randomPreset = PLANET_PRESETS[Math.floor(Math.random() * PLANET_PRESETS.length)];
    const id = await projectRepo.create({ name: data.name, description: data.description ?? "", parentId: data.parentId ?? null, color, icon, planetPreset: randomPreset.id, planetColor: color, sortOrder: get().projects.length });
    await get().loadProjects(); return id;
  },
  updateProject: async (id, data) => { await projectRepo.update(id, data); await get().loadProjects(); },
  deleteProject: async (id) => { await projectRepo.softDelete(id); await get().loadProjects(); },
  restoreProject: async (id) => { await projectRepo.restore(id); await get().loadProjects(); },
  permanentDelete: async (id) => { await projectRepo.permanentDelete(id); await get().loadProjects(); },
  archiveProject: async (id, archived) => { await projectRepo.update(id, { isArchived: archived }); await get().loadProjects(); },
  reorder: async (items) => { await projectRepo.reorder(items); await get().loadProjects(); },
  addFocusTime: async (projectId, seconds) => { await projectRepo.addFocusTime(projectId, seconds); await get().loadProjects(); },
}));
