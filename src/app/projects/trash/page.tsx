"use client";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useProjectStore } from "@/stores/project-store";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";

export default function TrashPage() {
  const { projects, loadProjects, restoreProject, permanentDelete } = useProjectStore();

  useEffect(() => { loadProjects(); }, []);

  const trashProjects = projects.filter(p => !!p.deletedAt);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
      className="p-4 md:p-6 space-y-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">🗑️ 回收站</h1>

      {trashProjects.length === 0 ? (
        <EmptyState icon="🗑️" title="回收站是空的" description="删除的项目会在这里保留 30 天，之后自动清理" />
      ) : (
        <div className="space-y-2">
          {trashProjects.map(p => (
            <div key={p.id} className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <span className="text-xl">{p.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">{p.name}</p>
                <p className="text-xs text-slate-400">
                  删除于 {p.deletedAt ? formatDistanceToNow(new Date(p.deletedAt), { addSuffix: true, locale: zhCN }) : ""}
                </p>
              </div>
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
              <Button variant="ghost" size="sm" onClick={() => restoreProject(p.id)}>恢复</Button>
              <Button variant="danger" size="sm" onClick={() => permanentDelete(p.id)}>永久删除</Button>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
