"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogHeader, DialogFooter } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { Dropdown, DropdownItem } from "@/components/ui/Dropdown";
import { ProjectIcon } from "@/components/ui/ProjectIcon";
import { useProjectStore } from "@/stores/project-store";
import { formatSecondsToHours } from "@/lib/timer-utils";
import { computePlanetState } from "@/lib/planet-utils";
import { useRouter } from "next/navigation";
import type { ProjectRow } from "@/types";

function ProjectCard({ project, onArchive, onDelete }: {
  project: ProjectRow;
  onArchive: (id: string, archived: boolean) => void;
  onDelete: (id: string) => void;
}) {
  const router = useRouter();
  const planetState = computePlanetState(project.totalFocusSeconds);

  return (
    <Card
      className="cursor-pointer"
      onClick={() => router.push(`/project?id=${project.id}`)}
    >
      <div className="flex items-start gap-4">
        <div
          className="w-1 self-stretch rounded-full flex-shrink-0"
          style={{ backgroundColor: project.color }}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <ProjectIcon name={project.icon} color={project.color} size={20} />
            <h3 className="font-semibold text-[#E8E6F0] truncate">{project.name}</h3>
          </div>
          <p className="text-xs text-[#6B6880] mt-1">
            {formatSecondsToHours(project.totalFocusSeconds)}h / Lv.{planetState.level.level} {planetState.level.name}
          </p>
          {project.description && (
            <p className="text-sm text-[#6B6880] mt-2 line-clamp-2">{project.description}</p>
          )}
          <div className="flex items-center gap-3 mt-3">
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#16161F] text-[#6B6880] border border-[#1E1E2A]">
              {planetState.level.name}
            </span>
          </div>
        </div>
        <div onClick={(e) => e.stopPropagation()}>
          <Dropdown
            trigger={
              <button className="p-1.5 hover:bg-[#16161F] rounded-lg text-[#6B6880] hover:text-[#E8E6F0] transition-colors">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="5" r="1" />
                  <circle cx="12" cy="12" r="1" />
                  <circle cx="12" cy="19" r="1" />
                </svg>
              </button>
            }
          >
            <DropdownItem onClick={() => router.push(`/project?id=${project.id}`)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
              </svg>
              详情
            </DropdownItem>
            <DropdownItem onClick={() => onArchive(project.id, !project.isArchived)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 8v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8" /><path d="M1 3h22v5H1z" /><path d="M10 12h4" />
              </svg>
              {project.isArchived ? "取消归档" : "归档"}
            </DropdownItem>
            <DropdownItem onClick={() => onDelete(project.id)} danger>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M10 11v6" /><path d="M14 11v6" />
              </svg>
              删除
            </DropdownItem>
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
  const [parentId, setParentId] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  useEffect(() => { loadProjects(); }, []);

  const activeProjects = projects.filter((p) => !p.deletedAt && !p.isArchived);
  const archivedProjects = projects.filter((p) => !p.deletedAt && p.isArchived);
  const parentProjects = projects.filter((p) => !p.deletedAt && !p.parentId);

  const handleCreate = async () => {
    if (!newName.trim() || newName.length > 50) return;
    await createProject({ name: newName.trim(), description: newDesc.trim(), parentId });
    setNewName(""); setNewDesc(""); setParentId(null); setDialogOpen(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto"
    >
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#E8E6F0]">项目</h1>
        <Button onClick={() => setDialogOpen(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          新建项目
        </Button>
      </div>

      {activeProjects.length === 0 && archivedProjects.length === 0 ? (
        <EmptyState
          icon="folder"
          title="还没有项目"
          description="创建你的第一个专注项目，开始计时之旅"
          action={{ label: "新建项目", onClick: () => setDialogOpen(true) }}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeProjects.map((p) => (
              <ProjectCard
                key={p.id}
                project={p}
                onArchive={archiveProject}
                onDelete={deleteProject}
              />
            ))}
          </div>

          {archivedProjects.length > 0 && (
            <div>
              <button
                onClick={() => setShowArchived(!showArchived)}
                className="text-sm text-[#6B6880] hover:text-[#E8E6F0] transition-colors"
              >
                {showArchived ? "隐藏" : "显示"} 已归档 ({archivedProjects.length})
              </button>
              {showArchived && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-3">
                  {archivedProjects.map((p) => (
                    <ProjectCard
                      key={p.id}
                      project={p}
                      onArchive={archiveProject}
                      onDelete={deleteProject}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader title="新建项目" description="创建一个新的专注项目" />
        <div className="space-y-4">
          <Input
            label="项目名称"
            placeholder="例如：高等数学"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            maxLength={50}
          />
          <Input
            label="描述（选填）"
            placeholder="简单描述项目内容"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            maxLength={500}
          />
          {parentProjects.length > 0 && (
            <div className="w-full">
              <label className="block text-sm font-medium text-[#E8E6F0] mb-1">父项目（选填）</label>
              <select
                value={parentId ?? ""}
                onChange={(e) => setParentId(e.target.value || null)}
                className="w-full rounded-lg border border-[#1E1E2A] bg-[#16161F] text-[#E8E6F0] px-3 py-2 text-sm min-h-[44px] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/50 focus:border-transparent transition-shadow"
              >
                <option value="">无（顶级项目）</option>
                {parentProjects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="secondary" onClick={() => setDialogOpen(false)}>取消</Button>
          <Button onClick={handleCreate} disabled={!newName.trim()}>创建</Button>
        </DialogFooter>
      </Dialog>
    </motion.div>
  );
}
