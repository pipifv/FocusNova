import type { TimeRecordRow, DistributionItem, TrendDataPoint } from "@/types";
import { formatDate, eachDay, startOfDay, endOfDay } from "./date-utils";

export function calculateDistribution(records: TimeRecordRow[], projectMap: Map<string, { name: string; color: string }>): DistributionItem[] {
  const total = records.reduce((s, r) => s + r.duration, 0);
  const map = new Map<string, number>();
  records.forEach(r => map.set(r.projectId, (map.get(r.projectId) || 0) + r.duration));
  return Array.from(map.entries()).map(([id, dur]) => {
    const p = projectMap.get(id) ?? { name: "未知", color: "#999" };
    return { projectId: id, projectName: p.name, projectColor: p.color, duration: dur, percentage: total > 0 ? (dur / total) * 100 : 0 };
  }).sort((a, b) => b.duration - a.duration);
}

export function calculateTrend(records: TimeRecordRow[], projectIds: string[], start: Date, end: Date): TrendDataPoint[] {
  return eachDay(start, end).map(day => {
    const ds = startOfDay(day).toISOString(), de = endOfDay(day).toISOString();
    const dayRecords = records.filter(r => r.startTime >= ds && r.startTime <= de);
    const point: TrendDataPoint = { date: formatDate(day), total: 0 };
    projectIds.forEach(pid => { const dur = dayRecords.filter(r => r.projectId === pid).reduce((s, r) => s + r.duration, 0); point[pid] = dur; point.total += dur; });
    return point;
  });
}

export function calculateStreak(records: TimeRecordRow[]): number {
  const dates = new Set(records.map(r => formatDate(r.startTime)));
  let streak = 0, check = new Date();
  if (!dates.has(formatDate(check))) check = new Date(check.getTime() - 86400000);
  while (dates.has(formatDate(check))) { streak++; check = new Date(check.getTime() - 86400000); }
  return streak;
}
