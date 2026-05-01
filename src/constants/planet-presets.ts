import type { PlanetPreset } from "@/types";
interface PresetDef { id: PlanetPreset; name: string; baseColor: string; description: string; }
export const PLANET_PRESETS: PresetDef[] = [
  { id: "MERCURY", name: "水星", baseColor: "#9CA3AF", description: "灰色岩石" },
  { id: "VENUS", name: "金星", baseColor: "#F59E0B", description: "金色光芒" },
  { id: "EARTH", name: "地球", baseColor: "#3B82F6", description: "蓝绿生命" },
  { id: "MARS", name: "火星", baseColor: "#EF4444", description: "红色荒原" },
  { id: "JUPITER", name: "木星", baseColor: "#F97316", description: "橙棕条纹" },
  { id: "SATURN", name: "土星", baseColor: "#EAB308", description: "淡黄光环" },
  { id: "URANUS", name: "天王星", baseColor: "#06B6D4", description: "冰蓝极寒" },
  { id: "NEPTUNE", name: "海王星", baseColor: "#1E40AF", description: "深蓝风暴" },
  { id: "CRYSTAL", name: "水晶", baseColor: "#E0E7FF", description: "水晶白" },
  { id: "LAVA", name: "熔岩", baseColor: "#DC2626", description: "熔岩黑红" },
  { id: "FOREST", name: "森林", baseColor: "#15803D", description: "森林绿" },
  { id: "OCEAN", name: "海洋", baseColor: "#6366F1", description: "海洋蓝紫" },
];
