"use client";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { useProjectStore } from "@/stores/project-store";
import type { TimerMode } from "@/types";

interface TimerSidebarProps {
  activeProjectId: string | null;
  onSelect: (id: string, name: string) => void;
}

export function TimerSidebar({ activeProjectId, onSelect }: TimerSidebarProps) {
  const { projects } = useProjectStore();
  const activeProjects = useMemo(
    () => projects.filter(p => !p.deletedAt && !p.isArchived),
    [projects]
  );

  return (
    <aside className="w-56 flex-shrink-0 border-l border-slate-200 dark:border-slate-800 flex flex-col py-4 bg-slate-50/50 dark:bg-slate-900/50">
      <div className="px-3 mb-4">
        <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          📁 项目列表
        </h2>
      </div>
      <nav className="flex-1 space-y-1 px-2 overflow-y-auto">
        {activeProjects.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4">暂无项目</p>
        ) : (
          activeProjects.map(p => (
            <motion.button
              key={p.id}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSelect(p.id, p.name)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left transition-all duration-150 ${
                p.id === activeProjectId
                  ? "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-medium ring-2 ring-indigo-300 dark:ring-indigo-700"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <span className="text-lg flex-shrink-0">{p.icon}</span>
              <span className="flex-1 truncate">{p.name}</span>
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
            </motion.button>
          ))
        )}
      </nav>
    </aside>
  );
}
