"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogHeader, DialogFooter } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { useProjectStore } from "@/stores/project-store";
import { timeRecordRepo } from "@/lib/data-layer";
import { formatDuration, formatSecondsToHours } from "@/lib/timer-utils";
import { computePlanetState } from "@/lib/planet-utils";
import { formatDate } from "@/lib/date-utils";
import type { TimeRecordRow } from "@/types";

function ProjectDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") || "";
  const { projects, loadProjects, createProject, deleteProject } = useProjectStore();
  const [records, setRecords] = useState<TimeRecordRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [subName, setSubName] = useState("");

  useEffect(() => { loadProjects(); }, []);

  const project = projects.find(p => p.id === id);
  const subProjects = projects.filter(p => p.parentId === id && !p.deletedAt);
  const planetState = project ? computePlanetState(project.totalFocusSeconds) : null;

  useEffect(() => {
    if (!project) return;
    (async () => {
      const recs = await timeRecordRepo.getAll({ projectId: id });
      setRecords(recs);
      setLoading(false);
    })();
  }, [project, id]);

  const handleCreateSub = async () => {
    if (!subName.trim() || !project) return;
    await createProject({ name: subName.trim(), parentId: project.id });
    setSubName("");
    setDialogOpen(false);
  };

  if (loading && !project) {
    return (
      <div className="p-4 md:p-6 max-w-2xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-100 dark:bg-slate-800 rounded w-48" />
          <div className="h-32 bg-slate-100 dark:bg-slate-800 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-4 md:p-6 max-w-2xl mx-auto">
        <p className="text-slate-500 dark:text-slate-400">项目未找到</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
      className="p-4 md:p-6 space-y-6 max-w-2xl mx-auto">
      <Card>
        <div className="flex items-start gap-4">
          <div className="w-1.5 self-stretch rounded-full flex-shrink-0" style={{ backgroundColor: project.color }} />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-3xl">{project.icon}</span>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">{project.name}</h1>
                {project.description && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{project.description}</p>}
              </div>
            </div>
            {planetState && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                <div>
                  <p className="text-xs text-slate-400">总专注时长</p>
                  <p className="text-lg font-bold font-timer text-slate-900 dark:text-slate-100">{formatSecondsToHours(project.totalFocusSeconds)}h</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">星球等级</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-slate-100">Lv.{planetState.level.level} {planetState.level.name}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">星球预设</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{project.planetPreset}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">星球半径</p>
                  <p className="text-sm font-timer text-slate-600 dark:text-slate-400">{planetState.radius.toFixed(2)}</p>
                </div>
              </div>
            )}
            {planetState && (
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                  <span>升级进度</span>
                  <span>{Math.round(planetState.progress * 100)}%</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500" style={{ backgroundColor: project.color, width: `${Math.min(planetState.progress * 100, 100)}%` }} />
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">子项目</h2>
          <Button size="sm" onClick={() => setDialogOpen(true)}>+ 新建</Button>
        </div>
        {subProjects.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-4">暂无子项目</p>
        ) : (
          <div className="space-y-2">
            {subProjects.map(sub => (
              <div key={sub.id} className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="text-lg">{sub.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">{sub.name}</p>
                  <p className="text-xs text-slate-400">{formatSecondsToHours(sub.totalFocusSeconds)} 小时</p>
                </div>
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: sub.color }} />
                <button onClick={() => deleteProject(sub.id)}
                  className="text-slate-400 hover:text-rose-500 transition-colors text-sm p-1">🗑️</button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <h2 className="text-lg font-semibold mb-4 text-slate-900 dark:text-slate-100">时间记录</h2>
        {records.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-4">暂无计时记录</p>
        ) : (
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {records.map(r => (
              <div key={r.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 text-sm">
                <span className="text-slate-400 w-24 flex-shrink-0">{formatDate(r.startTime)}</span>
                <span className="font-timer tabular-nums font-medium text-slate-900 dark:text-slate-100">{formatDuration(r.duration)}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded ${r.mode === "POMODORO" ? "bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-300" : "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"}`}>
                  {r.mode === "POMODORO" ? "🍅" : "⏱️"}
                </span>
                {r.isManual && <span className="text-xs text-amber-600 dark:text-amber-400">手动</span>}
                {r.note && <span className="text-xs text-slate-400 truncate flex-1">{r.note}</span>}
              </div>
            ))}
          </div>
        )}
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader title="新建子项目" description={`为「${project.name}」添加子项目`} />
        <Input label="子项目名称" placeholder="例如：线性代数" value={subName} onChange={e => setSubName(e.target.value)} maxLength={50} />
        <DialogFooter>
          <Button variant="secondary" onClick={() => setDialogOpen(false)}>取消</Button>
          <Button onClick={handleCreateSub} disabled={!subName.trim()}>创建</Button>
        </DialogFooter>
      </Dialog>
    </motion.div>
  );
}

export default function ProjectDetailPage() {
  return (
    <Suspense fallback={<div className="p-4 md:p-6 max-w-2xl mx-auto"><div className="animate-pulse space-y-4"><div className="h-8 bg-slate-100 dark:bg-slate-800 rounded w-48" /><div className="h-32 bg-slate-100 dark:bg-slate-800 rounded-xl" /></div></div>}>
      <ProjectDetailContent />
    </Suspense>
  );
}
