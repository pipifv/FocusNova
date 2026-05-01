export function formatDuration(seconds: number, showSeconds = false): string {
  const h = Math.floor(seconds / 3600), m = Math.floor((seconds % 3600) / 60), s = seconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return showSeconds ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(h)}:${pad(m)}`;
}

export function formatSecondsToHours(seconds: number): number { return Math.round((seconds / 3600) * 10) / 10; }

export function checkTimeOverlap(start1: string, end1: string, start2: string, end2: string): boolean {
  return new Date(start1).getTime() < new Date(end2).getTime() && new Date(start2).getTime() < new Date(end1).getTime();
}
