import type { PlanetLevel, PlanetComputedState } from "@/types";

export const PLANET_LEVELS: PlanetLevel[] = [
  { level: 1, name: "起源", minHours: 0, maxHours: 10, description: "灰色岩石，无大气层" },
  { level: 2, name: "觉醒", minHours: 10, maxHours: 30, description: "主色调渲染，纹理" },
  { level: 3, name: "活跃", minHours: 30, maxHours: 60, description: "大气层光晕" },
  { level: 4, name: "繁荣", minHours: 60, maxHours: 120, description: "表面光纹" },
  { level: 5, name: "辉煌", minHours: 120, maxHours: 200, description: "行星环" },
  { level: 6, name: "传奇", minHours: 200, maxHours: Infinity, description: "全特效 + 粒子" },
];

export function computePlanetState(totalFocusSeconds: number): PlanetComputedState {
  const totalHours = totalFocusSeconds / 3600;
  const level = PLANET_LEVELS.find(l => totalHours >= l.minHours && totalHours < l.maxHours) ?? PLANET_LEVELS[5];
  const radius = Math.min(1.0 * Math.pow(1.05, totalHours / 10), 3.0);
  const starCount = Math.min(Math.floor(totalHours), 200);
  const progress = level.maxHours === Infinity ? 0.95 : (totalHours - level.minHours) / (level.maxHours - level.minHours);
  return { totalHours, level, radius, starCount, progress };
}

export function shouldLevelUp(oldSeconds: number, newSeconds: number) {
  const oldLv = computePlanetState(oldSeconds).level.level;
  const newLv = computePlanetState(newSeconds).level.level;
  return oldLv !== newLv ? { leveledUp: true, oldLevel: computePlanetState(oldSeconds).level, newLevel: computePlanetState(newSeconds).level } : { leveledUp: false };
}
