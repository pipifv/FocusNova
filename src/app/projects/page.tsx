"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogHeader, DialogFooter } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { Dropdown, DropdownItem } from "@/components/ui/Dropdown";
import { useProjectStore } from "@/stores/project-store";
import { formatSecondsToHours } from "@/lib/timer-utils";
import { computePlanetState } from "@/lib/planet-utils";
import { useRouter } from "next/navigation";
import type { ProjectRow } from "@/types";

function ProjectCard({ project, onArchive, onDelete }: { project: ProjectRow; onArchive: (id: string, archived: boolean) => void; onDelete: (id: string) => void }) {
  const router = useRouter();
  const planetState = computePlanetState(project.totalFocusSeconds);
  const isTrash = !!project.deletedAt;

  return (
    <Card className={`cursor-pointer ${isTrash ? "opacity-60" : ""}`} onClick={() => router.push(`/project?id=${project.id}`)}>
      <div className="flex items-start gap-4">
        <div className="w-1 self-stretch rounded-full flex-shrink-0" style={{ backgroundColor: project.color }} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xl">{project.icon}</span>
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 truncate">{project.name}</h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {formatSecondsToHours(project.totalFocusSeconds)} 小时 · Lv.{planetState.level.level} {planetState.level.name}
          </p>
          {project.description && <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 line-clamp-2">{project.description}</p>}
          <div className="flex items-center gap-3 mt-3">
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              {planetState.level.name}
            </span>
          </div>
        </div>
        <div onClick={e => e.stopPropagation()}>
          <Dropdown trigger={<button className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 transition-colors">⋯</button>}>
            <DropdownItem onClick={() => router.push(`/project?id=${project.id}`)}>📋 详情</DropdownItem>
            <DropdownItem onClick={() => onArchive(project.id, !project.isArchived)}>
              {project.isArchived ? "📂 取消归档" : "📦 归档"}
            </DropdownItem>
            <DropdownItem onClick={() => onDelete(project.id)} danger>🗑️ 删除</DropdownItem>
          </Dropdown>
        </div>
      </div>
    </Card>
  );
}

export default function ProjectsPage() {
  const { projects, loadProjects, createProject, deleteProject, archiveProject } = useProjectStore();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  useEffect(() => { loadProjects(); }, []);

  const activeProjects = projects.filter(p => !p.deletedAt && !p.isArchived);
  const archivedProjects = projects.filter(p => !p.deletedAt && p.isArchived);

  const handleCreate = async () => {
    if (!newName.trim() || newName.length > 50) return;
    await createProject({ name: newName.trim(), description: newDesc.trim() });
    setNewName(""); setNewDesc(""); setDialogOpen(false);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
      className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">📁 项目</h1>
        <Button onClick={() => setDialogOpen(true)}>+ 新建项目</Button>
      </div>

      {activeProjects.length === 0 && archivedProjects.length === 0 ? (
        <EmptyState icon="📁" title="还没有项目" description="点击创建你的第一个专注项目" action={{ label: "新建项目", onClick: () => setDialogOpen(true) }} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeProjects.map(p => <ProjectCard key={p.id} project={p} onArchive={archiveProject} onDelete={deleteProject} />)}
          </div>

          {archivedProjects.length > 0 && (
            <div>
              <button onClick={() => setShowArchived(!showArchived)}
                className="text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors">
                {showArchived ? "隐藏" : "显示"}已归档 ({archivedProjects.length})
              </button>
              {showArchived && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-3">
                  {archivedProjects.map(p => <ProjectCard key={p.id} project={p} onArchive={archiveProject} onDelete={deleteProject} />)}
                </div>
              )}
            </div>
          )}
        </>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader title="新建项目" description="创建一个新的专注项目" />
        <div className="space-y-4">
          <Input label="项目名称" placeholder="例如：高等数学" value={newName} onChange={e => setNewName(e.target.value)} maxLength={50} />
          <Input label="描述（选填）" placeholder="简单描述项目内容" value={newDesc} onChange={e => setNewDesc(e.target.value)} maxLength={500} />
        </div>
        <DialogFooter>
          <Button variant="secondary" onClick={() => setDialogOpen(false)}>取消</Button>
          <Button onClick={handleCreate} disabled={!newName.trim()}>创建</Button>
        </DialogFooter>
      </Dialog>
    </motion.div>
  );
}
