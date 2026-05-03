"use client";
import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ProjectIcon } from "@/components/ui/ProjectIcon";
import type { TimerMode, ProjectRow, PomodoroPreset } from "@/types";

interface ProjectGridProps {
  mode: TimerMode;
  projects: ProjectRow[];
  selectedProjectId: string | null;
  expandedProject: string | null;
  onSelectProject: (id: string, name: string) => void;
  onPresetClick: (id: string, name: string, workMinutes: number, breakMinutes: number) => void;
  onToggleExpand: (id: string) => void;
  pomodoroWorkDuration: number;
  pomodoroBreakDuration: number;
}

function ParentCard({
  project,
  isActive,
  isExpanded,
  mode,
  children,
  selectedProjectId,
  expandedProject,
  onSelectProject,
  onPresetClick,
  onToggleExpand,
  pomodoroWorkDuration,
  pomodoroBreakDuration,
}: {
  project: ProjectRow;
  isActive: boolean;
  isExpanded: boolean;
  mode: TimerMode;
  children: ProjectRow[];
  selectedProjectId: string | null;
  expandedProject: string | null;
  onSelectProject: (id: string, name: string) => void;
  onPresetClick: (id: string, name: string, workMinutes: number, breakMinutes: number) => void;
  onToggleExpand: (id: string) => void;
  pomodoroWorkDuration: number;
  pomodoroBreakDuration: number;
}) {
  const presets: PomodoroPreset[] = [
    { id: "default", workMinutes: pomodoroWorkDuration, breakMinutes: pomodoroBreakDuration },
    ...(project.pomodoroPresets || []),
  ];

  const handleCardClick = () => {
    if (mode === "POMODORO") {
      onToggleExpand(project.id);
    }
    onSelectProject(project.id, project.name);
  };

  return (
    <div className="relative rounded-xl border border-[#1E1E2A] bg-[#111118] overflow-hidden">
      <div
        className="absolute left-0 top-0 bottom-0 w-1"
        style={{ backgroundColor: project.color }}
      />

      {/* Parent header */}
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={handleCardClick}
        className={`w-full flex items-center gap-2.5 px-3.5 py-3 text-left transition-all duration-200 ${
          isActive
            ? "bg-[#C5A059]/5"
            : "hover:bg-[#16161F]"
        }`}
      >
        <ProjectIcon
          name={project.icon}
          color={isActive ? "#C5A059" : project.color}
          size={20}
        />
        <span className={`flex-1 text-sm font-medium truncate ${
          isActive ? "text-[#C5A059]" : "text-[#E8E6F0]"
        }`}>
          {project.name}
        </span>
        {mode === "POMODORO" && (
          <span className={`text-[10px] transition-transform duration-200 ${
            isExpanded ? "rotate-180" : ""
          } text-[#6B6880]`}>
            ▼
          </span>
        )}
      </motion.button>

      {/* Presets dropdown (Pomodoro mode only) */}
      <AnimatePresence>
        {mode === "POMODORO" && isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-[#1E1E2A]/50"
          >
            <div className="px-3.5 py-1.5 space-y-0.5">
              {presets.map((preset, i) => (
                <button
                  key={preset.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onPresetClick(project.id, project.name, preset.workMinutes, preset.breakMinutes);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 text-xs text-[#6B6880] hover:bg-[#1E1E2A] hover:text-[#E8E6F0] rounded-md transition-colors text-left"
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: project.color }}
                  />
                  <span>
                    {i === 0
                      ? `默认 ${preset.workMinutes}/${preset.breakMinutes} min`
                      : `预设${i} ${preset.workMinutes}/${preset.breakMinutes} min`
                    }
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Child projects */}
      {children.length > 0 && (
        <div className="border-t border-[#1E1E2A]/50 px-2 py-1.5">
          <div className="flex flex-wrap gap-1">
            {children.map(child => {
              const childActive = selectedProjectId === child.id;
              const childExpanded = expandedProject === child.id;
              const childPresets: PomodoroPreset[] = [
                { id: "default", workMinutes: pomodoroWorkDuration, breakMinutes: pomodoroBreakDuration },
                ...(child.pomodoroPresets || []),
              ];

              const handleChildClick = () => {
                if (mode === "POMODORO") {
                  onToggleExpand(child.id);
                }
                onSelectProject(child.id, child.name);
              };

              return (
                <div key={child.id} className="w-full">
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={handleChildClick}
                    className={`w-full flex items-center gap-1.5 pl-2 pr-2 py-1.5 rounded-md text-xs transition-all duration-200 ${
                      childActive
                        ? "bg-[#C5A059]/10 text-[#C5A059]"
                        : "text-[#6B6880] hover:bg-[#16161F] hover:text-[#E8E6F0]"
                    }`}
                  >
                    <ProjectIcon
                      name={child.icon}
                      color={childActive ? "#C5A059" : child.color}
                      size={14}
                    />
                    <span className="flex-1 text-left truncate">{child.name}</span>
                    {mode === "POMODORO" && (
                      <span className={`text-[9px] transition-transform duration-200 ${
                        childExpanded ? "rotate-180" : ""
                      } text-[#6B6880]`}>
                        ▼
                      </span>
                    )}
                  </motion.button>

                  {/* Child presets */}
                  <AnimatePresence>
                    {mode === "POMODORO" && childExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden ml-3 border-l border-[#1E1E2A]/50"
                      >
                        <div className="px-2 py-1 space-y-0.5">
                          {childPresets.map((preset, i) => (
                            <button
                              key={preset.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                onPresetClick(child.id, child.name, preset.workMinutes, preset.breakMinutes);
                              }}
                              className="w-full flex items-center gap-1.5 px-2 py-1 text-[11px] text-[#6B6880] hover:bg-[#1E1E2A] hover:text-[#E8E6F0] rounded-md transition-colors text-left"
                            >
                              <span
                                className="w-1 h-1 rounded-full flex-shrink-0"
                                style={{ backgroundColor: child.color }}
                              />
                              <span>
                                {i === 0
                                  ? `默认 ${preset.workMinutes}/${preset.breakMinutes} min`
                                  : `预设${i} ${preset.workMinutes}/${preset.breakMinutes} min`
                                }
                              </span>
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function ProjectGrid({
  mode,
  projects,
  selectedProjectId,
  expandedProject,
  onSelectProject,
  onPresetClick,
  onToggleExpand,
  pomodoroWorkDuration,
  pomodoroBreakDuration,
}: ProjectGridProps) {
  const topLevel = useMemo(
    () => projects.filter(p => !p.deletedAt && !p.isArchived && !p.parentId),
    [projects]
  );

  const getChildren = (parentId: string) =>
    projects.filter(p => !p.deletedAt && !p.isArchived && p.parentId === parentId);

  if (topLevel.length === 0) {
    return (
      <div className="flex items-center justify-center h-full py-12">
        <p className="text-xs text-[#6B6880]">暂无项目，请先创建项目</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="grid gap-3" style={{
        gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
        maxWidth: "calc(5 * 200px + 4 * 0.75rem)",
      }}>
        {topLevel.map(p => {
          const isActive = selectedProjectId === p.id;
          const isExpanded = expandedProject === p.id;
          const children = getChildren(p.id);

          return (
            <ParentCard
              key={p.id}
              project={p}
              isActive={isActive}
              isExpanded={isExpanded}
              mode={mode}
              children={children}
              selectedProjectId={selectedProjectId}
              expandedProject={expandedProject}
              onSelectProject={onSelectProject}
              onPresetClick={onPresetClick}
              onToggleExpand={onToggleExpand}
              pomodoroWorkDuration={pomodoroWorkDuration}
              pomodoroBreakDuration={pomodoroBreakDuration}
            />
          );
        })}
      </div>
    </div>
  );
}
