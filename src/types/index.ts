export type PlanetPreset = "MERCURY" | "VENUS" | "EARTH" | "MARS" | "JUPITER" | "SATURN" | "URANUS" | "NEPTUNE" | "CRYSTAL" | "LAVA" | "FOREST" | "OCEAN";
export type TimerMode = "STOPWATCH" | "POMODORO";
export type TimerStatus = "idle" | "running" | "paused";
export type PomodoroPhase = "work" | "break";
export type Theme = "dark";

export interface PomodoroPreset {
  id: string; workMinutes: number; breakMinutes: number;
}

export interface ProjectRow {
  id: string; parentId: string | null; name: string; description: string;
  color: string; icon: string; isArchived: boolean; sortOrder: number;
  planetPreset: PlanetPreset; planetColor: string; totalFocusSeconds: number;
  pomodoroPresets: PomodoroPreset[];
  deletedAt: string | null; createdAt: string; updatedAt: string;
}

export interface TimeRecordRow {
  id: string; projectId: string; startTime: string; endTime: string;
  duration: number; mode: TimerMode; isManual: boolean; note: string; createdAt: string;
}

export interface NoteRow {
  id: string; date: string; content: string; mood: number | null;
  createdAt: string; updatedAt: string;
}

export interface DeadlineRow {
  id: string; projectId: string | null; title: string; dueDate: string;
  priority: number; isCompleted: boolean; reminderAt: string | null;
  note: string; createdAt: string; updatedAt: string;
}

export interface StatsCard { today: number; week: number; month: number; streak: number; longestSession: number; }
export interface DistributionItem { projectId: string; projectName: string; projectColor: string; duration: number; percentage: number; }
export interface TrendDataPoint { date: string; total: number; [projectId: string]: number | string; }
export interface HeatmapData { date: string; value: number; }
export interface PlanetLevel { level: number; name: string; minHours: number; maxHours: number; description: string; }
export interface PlanetComputedState { totalHours: number; level: PlanetLevel; radius: number; starCount: number; progress: number; }
