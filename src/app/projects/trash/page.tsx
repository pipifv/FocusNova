"use client";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProjectIcon } from "@/components/ui/ProjectIcon";
import { useProjectStore } from "@/stores/project-store";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";

export default function TrashPage() {
  const { projects, loadProjects, restoreProject, permanentDelete } = useProjectStore();

  useEffect(() => { loadProjects(); }, []);

  const trashProjects = projects.filter((p) => !!p.deletedAt);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="p-4 md:p-6 space-y-6 max-w-2xl mx-auto"
    >
      <div className="flex items-center gap-2">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#C5A059" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M10 11v6" /><path d="M14 11v6" />
        </svg>
        <h1 className="text-2xl font-bold text-[#E8E6F0]">回收站</h1>
      </div>

      {trashProjects.length === 0 ? (
        <EmptyState
          icon="trash"
          title="回收站是空的"
          description="删除的项目会在这里保留30天，之后自动清理"
        />
      ) : (
        <div className="space-y-2">
          {trashProjects.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-3 p-4 rounded-xl border border-[#1E1E2A] bg-[#111118]"
            >
              <ProjectIcon name={p.icon} color={p.color} size={20} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#E8E6F0] truncate">{p.name}</p>
                <p className="text-xs text-[#6B6880]">
                  删除于{" "}
                  {p.deletedAt
                    ? formatDistanceToNow(new Date(p.deletedAt), { addSuffix: true, locale: zhCN })
                    : ""}
                </p>
              </div>
              <span
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: p.color }}
              />
              <Button variant="ghost" size="sm" onClick={() => restoreProject(p.id)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 4v6h6" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                </svg>
                恢复
              </Button>
              <Button variant="danger" size="sm" onClick={() => permanentDelete(p.id)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                </svg>
                永久删除
              </Button>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
