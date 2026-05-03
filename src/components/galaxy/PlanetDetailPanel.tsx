"use client";
import { motion, AnimatePresence } from "framer-motion";
import type { ProjectRow, PlanetComputedState } from "@/types";
import { formatSecondsToHours } from "@/lib/timer-utils";
import { ProjectIcon } from "@/components/ui/ProjectIcon";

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
          className="absolute right-4 top-4 bottom-4 w-72 bg-[#111118] border border-[#1E1E2A] rounded-xl shadow-xl p-5 overflow-y-auto z-10"
        >
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#16161F] text-[#6B6880]"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
          <div className="text-center mb-4">
            <ProjectIcon name={project.icon} color={project.color} size={40} />
            <h3 className="text-lg font-bold text-[#E8E6F0] mt-2">{project.name}</h3>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-xs text-[#6B6880] uppercase tracking-wider">等级</p>
              <p className="text-sm font-semibold text-[#E8E6F0]">
                Lv.{planetState.level.level} {planetState.level.name}
              </p>
              <p className="text-xs text-[#6B6880]">{planetState.level.description}</p>
            </div>
            <div>
              <p className="text-xs text-[#6B6880] uppercase tracking-wider">总专注时长</p>
              <p className="text-sm font-semibold text-[#E8E6F0] font-timer tabular-nums">
                {formatSecondsToHours(project.totalFocusSeconds)} 小时
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6B6880] uppercase tracking-wider">升级进度</p>
              <div className="w-full bg-[#16161F] rounded-full h-2 mt-1 overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: project.color, width: `${Math.min(planetState.progress * 100, 100)}%` }}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(planetState.progress * 100, 100)}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <p className="text-xs text-[#6B6880] mt-1">{Math.round(planetState.progress * 100)}%</p>
            </div>
            <div className="flex gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: project.color }} />
              <span className="text-xs text-[#6B6880]">{project.planetPreset}</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
