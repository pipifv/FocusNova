export const PROJECT_COLORS = ["#EF4444","#F97316","#F59E0B","#84CC16","#10B981","#06B6D4","#3B82F6","#6366F1","#8B5CF6","#EC4899","#78716C","#F8FAFC"];
export function getRandomColor(): string { return PROJECT_COLORS[Math.floor(Math.random() * PROJECT_COLORS.length)]; }
