"use client";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useProjectStore } from "@/stores/project-store";
import { ProjectIcon } from "@/components/ui/ProjectIcon";
import type { TimerMode, PomodoroPreset } from "@/types";

interface TimerSidebarProps {
  activeProjectId: string | null;
  mode: TimerMode;
  onSelect: (id: string, name: string, workMinutes?: number, breakMinutes?: number) => void;
  defaultWork: number;
  defaultBreak: number;
}

export function TimerSidebar({ activeProjectId, mode, onSelect, defaultWork, defaultBreak }: TimerSidebarProps) {
  const { projects } = useProjectStore();
  const [expandedProject, setExpandedProject] = useState<string | null>(null);

  const topLevel = useMemo(
    () => projects.filter(p => !p.deletedAt && !p.isArchived && !p.parentId),
    [projects]
  );

  const getChildren = (parentId: string) =>
    projects.filter(p => !p.deletedAt && !p.isArchived && p.parentId === parentId);

  if (mode === "POMODORO") {
    return (
      <aside className="w-64 flex-shrink-0 border-l border-[#1E1E2A] flex flex-col py-4 bg-[#0A0A10]">
        <div className="px-3 mb-4">
          <h2 className="text-sm font-semibold text-[#6B6880] uppercase tracking-wider">番茄钟</h2>
        </div>
        <nav className="flex-1 space-y-1 px-2 overflow-y-auto">
          {topLevel.length === 0 ? (
            <p className="text-xs text-[#6B6880] text-center py-4">暂无项目</p>
          ) : (
            topLevel.map(p => {
              const presets: PomodoroPreset[] = [
                { id: "default", workMinutes: defaultWork, breakMinutes: defaultBreak },
                ...(p.pomodoroPresets || []),
              ];
              const isExpanded = expandedProject === p.id;

              return (
                <div key={p.id}>
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      onSelect(p.id, p.name, defaultWork, defaultBreak);
                      setExpandedProject(isExpanded ? null : p.id);
                    }}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-all duration-150 ${
                      activeProjectId === p.id
                        ? "bg-[#C5A059]/10 text-[#C5A059] font-medium ring-1 ring-[#C5A059]/30"
                        : "text-[#6B6880] hover:bg-[#111118] hover:text-[#E8E6F0]"
                    }`}
                  >
                    <ProjectIcon name={p.icon} color={activeProjectId === p.id ? "#C5A059" : p.color} size={18} />
                    <span className="flex-1 truncate">{p.name}</span>
                    <span className="text-[10px] text-[#6B6880]">{isExpanded ? "▲" : "▼"}</span>
                  </motion.button>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden ml-6 border-l border-[#1E1E2A]"
                      >
                        {presets.map((preset, i) => (
                          <button
                            key={preset.id}
                            onClick={() => onSelect(p.id, p.name, preset.workMinutes, preset.breakMinutes)}
                            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#6B6880] hover:bg-[#111118] hover:text-[#E8E6F0] rounded-lg transition-colors text-left"
                          >
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: p.color }} />
                            {i === 0 ? `默认 ${preset.workMinutes}/${preset.breakMinutes}` : `P${i} ${preset.workMinutes}/${preset.breakMinutes} min`}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {getChildren(p.id).map(child => {
                    const childPresets: PomodoroPreset[] = [
                      { id: "default", workMinutes: defaultWork, breakMinutes: defaultBreak },
                      ...(child.pomodoroPresets || []),
                    ];
                    return (
                      <div key={child.id} className="ml-4 border-l border-[#1E1E2A]">
                        <motion.button
                          whileTap={{ scale: 0.97 }}
                          onClick={() => onSelect(child.id, child.name, defaultWork, defaultBreak)}
                          className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-left transition-all ${
                            activeProjectId === child.id
                              ? "bg-[#C5A059]/10 text-[#C5A059] font-medium"
                              : "text-[#6B6880] hover:bg-[#111118] hover:text-[#E8E6F0]"
                          }`}
                        >
                          <ProjectIcon name={child.icon} color={activeProjectId === child.id ? "#C5A059" : child.color} size={14} />
                          <span className="flex-1 truncate">{child.name}</span>
                        </motion.button>
                      </div>
                    );
                  })}
                </div>
              );
            })
          )}
        </nav>
      </aside>
    );
  }

  // STOPWATCH mode
  return (
    <aside className="w-56 flex-shrink-0 border-l border-[#1E1E2A] flex flex-col py-4 bg-[#0A0A10]">
      <div className="px-3 mb-4">
        <h2 className="text-sm font-semibold text-[#6B6880] uppercase tracking-wider">选择项目</h2>
      </div>
      <nav className="flex-1 space-y-1 px-2 overflow-y-auto">
        {topLevel.length === 0 ? (
          <p className="text-xs text-[#6B6880] text-center py-4">暂无项目</p>
        ) : (
          topLevel.map(p => (
            <div key={p.id}>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => onSelect(p.id, p.name)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left transition-all duration-150 ${
                  p.id === activeProjectId
                    ? "bg-[#C5A059]/10 text-[#C5A059] font-medium ring-1 ring-[#C5A059]/30"
                    : "text-[#6B6880] hover:bg-[#111118] hover:text-[#E8E6F0]"
                }`}
              >
                <ProjectIcon name={p.icon} color={activeProjectId === p.id ? "#C5A059" : p.color} size={18} />
                <span className="flex-1 truncate">{p.name}</span>
              </motion.button>
              {getChildren(p.id).map(child => (
                <motion.button
                  key={child.id}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onSelect(child.id, child.name)}
                  className={`w-full flex items-center gap-3 pl-8 pr-3 py-2 rounded-lg text-xs text-left transition-all ml-2 border-l border-[#1E1E2A] ${
                    child.id === activeProjectId
                      ? "bg-[#C5A059]/10 text-[#C5A059] font-medium"
                      : "text-[#6B6880] hover:bg-[#111118] hover:text-[#E8E6F0]"
                  }`}
                >
                  <ProjectIcon name={child.icon} color={activeProjectId === child.id ? "#C5A059" : child.color} size={14} />
                  <span className="flex-1 truncate">{child.name}</span>
                </motion.button>
              ))}
            </div>
          ))
        )}
      </nav>
    </aside>
  );
}
