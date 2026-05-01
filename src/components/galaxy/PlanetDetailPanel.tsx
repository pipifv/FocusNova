"use client";
import { motion, AnimatePresence } from "framer-motion";
import type { ProjectRow, PlanetComputedState } from "@/types";
import { formatSecondsToHours } from "@/lib/timer-utils";

interface PlanetDetailPanelProps {
  project: ProjectRow | null;
  planetState: PlanetComputedState | null;
  onClose: () => void;
}

export function PlanetDetailPanel({ project, planetState, onClose }: PlanetDetailPanelProps) {
  return (
    <AnimatePresence>
      {project && planetState && (
        <motion.div
          initial={{ x: 300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 300, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="absolute right-4 top-4 bottom-4 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-5 overflow-y-auto z-10"
        >
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
          >
            ✕
          </button>
          <div className="text-center mb-4">
            <span className="text-4xl">{project.icon}</span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-2">{project.name}</h3>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">等级</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Lv.{planetState.level.level} {planetState.level.name}
              </p>
              <p className="text-xs text-slate-400">{planetState.level.description}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">总专注时长</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 font-timer tabular-nums">
                {formatSecondsToHours(project.totalFocusSeconds)} 小时
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">升级进度</p>
              <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 mt-1 overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: project.color, width: `${Math.min(planetState.progress * 100, 100)}%` }}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(planetState.progress * 100, 100)}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <p className="text-xs text-slate-400 mt-1">{Math.round(planetState.progress * 100)}%</p>
            </div>
            <div className="flex gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: project.color }} />
              <span className="text-xs text-slate-500 dark:text-slate-400">{project.planetPreset}</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
