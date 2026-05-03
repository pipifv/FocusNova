import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { TimerMode, TimerStatus, PomodoroPhase } from "@/types";

interface TimerState {
  status: TimerStatus; projectId: string | null; projectName: string | null;
  mode: TimerMode; pomodoroPhase: PomodoroPhase;
  startTime: number | null; elapsedBeforePause: number;
  pomodoroWorkDuration: number; pomodoroBreakDuration: number;
  start: (projectId: string, projectName: string, mode: TimerMode) => void;
  switchProject: (projectId: string, projectName: string) => void;
  pause: () => void; resume: () => void;
  stop: () => { projectId: string; duration: number; mode: TimerMode } | null;
  tick: (now: number) => { elapsed: number; phaseDuration: number };
  skipBreak: () => void; switchToBreak: () => void; switchToWork: () => void;
  setPomodoroWorkDuration: (d: number) => void; setPomodoroBreakDuration: (d: number) => void;
  getSnapshot: () => Partial<TimerState>;
  syncFromPeer: (state: Partial<TimerState>) => void;
}

export const useTimerStore = create<TimerState>()(persist(
  (set, get) => ({
    status: "idle", projectId: null, projectName: null, mode: "STOPWATCH",
    pomodoroPhase: "work", startTime: null, elapsedBeforePause: 0,
    pomodoroWorkDuration: 35, pomodoroBreakDuration: 5,

    start: (projectId, projectName, mode) => set({
      status: "running", projectId, projectName, mode,
      startTime: Date.now(), elapsedBeforePause: 0, pomodoroPhase: "work",
    }),

    switchProject: (projectId, projectName) => set({ projectId, projectName }),

    pause: () => {
      const s = get();
      if (s.status !== "running" || !s.startTime) return;
      set({ status: "paused", elapsedBeforePause: s.elapsedBeforePause + Math.floor((Date.now() - s.startTime) / 1000), startTime: null });
    },

    resume: () => set({ status: "running", startTime: Date.now() }),

    stop: () => {
      const s = get();
      if (!s.projectId) return null;
      const elapsed = s.startTime ? s.elapsedBeforePause + Math.floor((Date.now() - s.startTime) / 1000) : s.elapsedBeforePause;
      const result = { projectId: s.projectId, duration: elapsed, mode: s.mode };
      set({ status: "idle", projectId: null, projectName: null, startTime: null, elapsedBeforePause: 0, pomodoroPhase: "work" });
      return result;
    },

    tick: (now) => {
      const s = get();
      if (s.status !== "running" || !s.startTime) return { elapsed: 0, phaseDuration: 0 };
      const elapsed = s.elapsedBeforePause + Math.floor((now - s.startTime) / 1000);
      const phaseDuration = s.mode === "POMODORO"
        ? (s.pomodoroPhase === "work" ? s.pomodoroWorkDuration * 60 : s.pomodoroBreakDuration * 60)
        : Infinity;
      return { elapsed, phaseDuration };
    },

    skipBreak: () => set({ pomodoroPhase: "work", elapsedBeforePause: 0, startTime: Date.now() }),
    switchToBreak: () => set({ pomodoroPhase: "break", elapsedBeforePause: 0, startTime: Date.now() }),
    switchToWork: () => set({ pomodoroPhase: "work", elapsedBeforePause: 0, startTime: Date.now() }),
    setPomodoroWorkDuration: (d) => set({ pomodoroWorkDuration: d }),
    setPomodoroBreakDuration: (d) => set({ pomodoroBreakDuration: d }),

    getSnapshot: () => {
      const s = get();
      return { status: s.status, projectId: s.projectId, projectName: s.projectName, mode: s.mode, pomodoroPhase: s.pomodoroPhase, startTime: s.startTime, elapsedBeforePause: s.elapsedBeforePause };
    },

    syncFromPeer: (peerState) => set((state) => {
      if (state.status === "idle" && peerState.status === "running") return { ...state, ...peerState };
      return state;
    }),
  }),
  {
    name: "mindnova-timer-state",
    partialize: (state) => ({ status: state.status, projectId: state.projectId, projectName: state.projectName, mode: state.mode, pomodoroPhase: state.pomodoroPhase, startTime: state.startTime, elapsedBeforePause: state.elapsedBeforePause }),
  }
));
