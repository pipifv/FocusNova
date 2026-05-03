"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogHeader, DialogFooter } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { ProjectIcon } from "@/components/ui/ProjectIcon";
import { useProjectStore } from "@/stores/project-store";
import { useTimerStore } from "@/stores/timer-store";
import { timeRecordRepo } from "@/lib/data-layer";
import { formatDuration, formatSecondsToHours } from "@/lib/timer-utils";
import { computePlanetState } from "@/lib/planet-utils";
import { formatDate } from "@/lib/date-utils";
import { PROJECT_COLORS } from "@/constants/color-palette";
import { ICON_LIBRARY } from "@/constants/icon-library";
import type { TimeRecordRow, PomodoroPreset } from "@/types";

/* ---------- small SVG helpers (no emoji) ---------- */

function PlusIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function TrashIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M10 11v6" /><path d="M14 11v6" />
    </svg>
  );
}

function ChevronLeftIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

function ArchiveIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 8v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8" /><path d="M1 3h22v5H1z" /><path d="M10 12h4" />
    </svg>
  );
}

function CheckIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function EditIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

/* ---------- component ---------- */

function ProjectDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") || "";
  const { projects, loadProjects, createProject, deleteProject, updateProject, archiveProject } = useProjectStore();
  const { pomodoroWorkDuration, pomodoroBreakDuration } = useTimerStore();
  const [records, setRecords] = useState<TimeRecordRow[]>([]);
  const [loading, setLoading] = useState(true);

  /* edit mode */
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editColor, setEditColor] = useState("");
  const [editIcon, setEditIcon] = useState("");

  /* pomodoro presets local state */
  const [localPresets, setLocalPresets] = useState<PomodoroPreset[]>([]);

  /* subproject dialog */
  const [dialogOpen, setDialogOpen] = useState(false);
  const [subName, setSubName] = useState("");

  /* confirm dialog for archive/delete */
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"archive" | "delete" | null>(null);

  useEffect(() => { loadProjects(); }, []);

  const project = projects.find((p) => p.id === id);
  const subProjects = projects.filter((p) => p.parentId === id && !p.deletedAt);
  const planetState = project ? computePlanetState(project.totalFocusSeconds) : null;

  /* initialise local presets once project loads */
  useEffect(() => {
    if (project) {
      setLocalPresets([...project.pomodoroPresets]);
    }
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    (async () => {
      const recs = await timeRecordRepo.getAll({ projectId: id });
      setRecords(recs);
      setLoading(false);
    })();
  }, [project, id]);

  /* enter edit mode */
  const startEdit = () => {
    if (!project) return;
    setEditName(project.name);
    setEditDesc(project.description);
    setEditColor(project.color);
    setEditIcon(project.icon);
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
  };

  const saveEdit = async () => {
    if (!project || !editName.trim()) return;
    await updateProject(project.id, {
      name: editName.trim(),
      description: editDesc.trim(),
      color: editColor,
      icon: editIcon,
    });
    setEditing(false);
  };

  /* pomodoro presets */
  const savePresets = async () => {
    if (!project) return;
    await updateProject(project.id, { pomodoroPresets: localPresets });
  };

  const addPreset = () => {
    if (localPresets.length >= 3) return;
    const newPreset: PomodoroPreset = {
      id: `preset_${Date.now()}`,
      workMinutes: 25,
      breakMinutes: 5,
    };
    setLocalPresets([...localPresets, newPreset]);
  };

  const removePreset = (presetId: string) => {
    setLocalPresets(localPresets.filter((p) => p.id !== presetId));
  };

  const updatePresetField = (presetId: string, field: "workMinutes" | "breakMinutes", val: number) => {
    setLocalPresets(
      localPresets.map((p) => (p.id === presetId ? { ...p, [field]: Math.max(1, Math.min(val, 120)) } : p))
    );
  };

  /* subproject */
  const handleCreateSub = async () => {
    if (!subName.trim() || !project) return;
    await createProject({ name: subName.trim(), parentId: project.id });
    setSubName("");
    setDialogOpen(false);
  };

  /* archive / delete */
  const handleConfirm = async () => {
    if (!project) return;
    if (confirmAction === "archive") {
      await archiveProject(project.id, !project.isArchived);
    } else if (confirmAction === "delete") {
      await deleteProject(project.id);
    }
    setConfirmOpen(false);
    setConfirmAction(null);
  };

  /* loading */
  if (loading && !project) {
    return (
      <div className="p-4 md:p-6 max-w-2xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-[#16161F] rounded w-48" />
          <div className="h-32 bg-[#16161F] rounded-xl" />
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-4 md:p-6 max-w-2xl mx-auto">
        <p className="text-[#6B6880]">项目未找到</p>
      </div>
    );
  }

  const defaultPresetWork = pomodoroWorkDuration;
  const defaultPresetBreak = pomodoroBreakDuration;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="p-4 md:p-6 space-y-6 max-w-2xl mx-auto"
    >
      {/* ---- back button ---- */}
      <button
        onClick={() => window.history.back()}
        className="flex items-center gap-1 text-sm text-[#6B6880] hover:text-[#E8E6F0] transition-colors"
      >
        <ChevronLeftIcon size={16} />
        返回
      </button>

      {/* ---- main info card ---- */}
      <Card>
        <div className="flex items-start gap-4">
          <div
            className="w-1.5 self-stretch rounded-full flex-shrink-0"
            style={{ backgroundColor: project.color }}
          />
          <div className="flex-1">
            {editing ? (
              /* Edit mode */
              <div className="space-y-4">
                <Input
                  label="项目名称"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  maxLength={50}
                />
                <Input
                  label="描述"
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  maxLength={500}
                />

                {/* Color picker */}
                <div>
                  <label className="block text-sm font-medium text-[#E8E6F0] mb-2">颜色</label>
                  <div className="grid grid-cols-6 gap-2">
                    {PROJECT_COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={() => setEditColor(c)}
                        className={`w-9 h-9 rounded-lg border-2 transition-all ${
                          editColor === c ? "border-[#C5A059] scale-110" : "border-transparent hover:scale-105"
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>

                {/* Icon picker */}
                <div>
                  <label className="block text-sm font-medium text-[#E8E6F0] mb-2">图标</label>
                  <div className="grid grid-cols-5 gap-2">
                    {ICON_LIBRARY.map((iconKey) => (
                      <button
                        key={iconKey}
                        onClick={() => setEditIcon(iconKey)}
                        className={`p-2 rounded-lg border transition-all flex items-center justify-center ${
                          editIcon === iconKey
                            ? "border-[#C5A059] bg-[#C5A059]/10"
                            : "border-[#1E1E2A] hover:border-[#6B6880]"
                        }`}
                      >
                        <ProjectIcon
                          name={iconKey}
                          color={editIcon === iconKey ? "#C5A059" : "#6B6880"}
                          size={22}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button variant="secondary" onClick={cancelEdit}>
                    取消
                  </Button>
                  <Button onClick={saveEdit} disabled={!editName.trim()}>
                    <CheckIcon />
                    保存
                  </Button>
                </div>
              </div>
            ) : (
              /* Display mode */
              <>
                <div className="flex items-center gap-2">
                  <ProjectIcon name={project.icon} color={project.color} size={28} />
                  <div>
                    <h1 className="text-xl font-bold text-[#E8E6F0]">{project.name}</h1>
                    {project.description && (
                      <p className="text-sm text-[#6B6880] mt-1">{project.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-4">
                  <Button variant="ghost" size="sm" onClick={startEdit}>
                    <EditIcon />
                    编辑
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setConfirmAction("archive");
                      setConfirmOpen(true);
                    }}
                  >
                    <ArchiveIcon />
                    {project.isArchived ? "取消归档" : "归档"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setConfirmAction("delete");
                      setConfirmOpen(true);
                    }}
                  >
                    <TrashIcon />
                    删除
                  </Button>
                </div>

                {planetState && (
                  <>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                      <div>
                        <p className="text-xs text-[#6B6880]">总专注时长</p>
                        <p className="text-lg font-bold font-timer text-[#E8E6F0]">
                          {formatSecondsToHours(project.totalFocusSeconds)}h
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#6B6880]">星球等级</p>
                        <p className="text-lg font-bold text-[#E8E6F0]">
                          Lv.{planetState.level.level} {planetState.level.name}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#6B6880]">星球预设</p>
                        <p className="text-sm text-[#6B6880]">{project.planetPreset}</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#6B6880]">星球半径</p>
                        <p className="text-sm font-timer text-[#6B6880]">
                          {planetState.radius.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs text-[#6B6880] mb-1">
                        <span>升级进度</span>
                        <span>{Math.round(planetState.progress * 100)}%</span>
                      </div>
                      <div className="w-full bg-[#16161F] rounded-full h-2 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            backgroundColor: project.color,
                            width: `${Math.min(planetState.progress * 100, 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </Card>

      {/* ---- pomodoro presets ---- */}
      {!editing && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[#E8E6F0]">番茄钟预设</h2>
            {localPresets.length < 3 && (
              <Button size="sm" variant="secondary" onClick={addPreset}>
                <PlusIcon />
                添加番茄钟
              </Button>
            )}
          </div>

          {/* Default preset (read-only) */}
          <div className="p-3 rounded-lg border border-[#1E1E2A] bg-[#16161F] mb-3 opacity-60">
            <div className="flex items-center gap-2 mb-1">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6B6880" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />
              </svg>
              <span className="text-xs text-[#6B6880] font-medium">默认预设（全局）</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-[#6B6880]">工作</span>
                <span className="text-sm font-medium font-timer text-[#6B6880]">{defaultPresetWork}min</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-[#6B6880]">休息</span>
                <span className="text-sm font-medium font-timer text-[#6B6880]">{defaultPresetBreak}min</span>
              </div>
            </div>
          </div>

          {/* Custom presets (editable) */}
          {localPresets.length === 0 && (
            <p className="text-sm text-[#6B6880] text-center py-3">暂无自定义预设，点击上方按钮添加</p>
          )}

          {localPresets.map((preset, idx) => (
            <div
              key={preset.id}
              className="p-3 rounded-lg border border-[#1E1E2A] bg-[#111118] mb-2"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#C5A059]">番茄钟 {idx + 1}</span>
                <button
                  onClick={() => removePreset(preset.id)}
                  className="p-1 rounded hover:bg-[#B07A7A]/10 text-[#6B6880] hover:text-[#B07A7A] transition-colors"
                >
                  <TrashIcon size={13} />
                </button>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <label className="text-xs text-[#6B6880]">工作</label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={preset.workMinutes}
                    onChange={(e) => updatePresetField(preset.id, "workMinutes", parseInt(e.target.value) || 0)}
                    className="w-16 rounded-lg border border-[#1E1E2A] bg-[#16161F] text-[#E8E6F0] px-2 py-1 text-sm font-timer text-center focus:outline-none focus:ring-2 focus:ring-[#C5A059]/50 focus:border-transparent"
                  />
                  <span className="text-xs text-[#6B6880]">min</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <label className="text-xs text-[#6B6880]">休息</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={preset.breakMinutes}
                    onChange={(e) => updatePresetField(preset.id, "breakMinutes", parseInt(e.target.value) || 0)}
                    className="w-16 rounded-lg border border-[#1E1E2A] bg-[#16161F] text-[#E8E6F0] px-2 py-1 text-sm font-timer text-center focus:outline-none focus:ring-2 focus:ring-[#C5A059]/50 focus:border-transparent"
                  />
                  <span className="text-xs text-[#6B6880]">min</span>
                </div>
              </div>
            </div>
          ))}

          {localPresets.length > 0 && (
            <Button size="sm" className="mt-2" onClick={savePresets}>
              <CheckIcon />
              保存预设
            </Button>
          )}
        </Card>
      )}

      {/* ---- subprojects ---- */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-[#E8E6F0]">子项目</h2>
          <Button size="sm" onClick={() => setDialogOpen(true)}>
            <PlusIcon />
            新建
          </Button>
        </div>
        {subProjects.length === 0 ? (
          <p className="text-sm text-[#6B6880] text-center py-4">暂无子项目</p>
        ) : (
          <div className="space-y-2">
            {subProjects.map((sub) => (
              <div
                key={sub.id}
                className="flex items-center gap-3 p-3 rounded-lg border border-[#1E1E2A] hover:border-[#C5A059]/30 transition-colors"
              >
                <ProjectIcon name={sub.icon} color={sub.color} size={18} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#E8E6F0] truncate">{sub.name}</p>
                  <p className="text-xs text-[#6B6880]">
                    {formatSecondsToHours(sub.totalFocusSeconds)}h
                  </p>
                </div>
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: sub.color }}
                />
                <button
                  onClick={() => deleteProject(sub.id)}
                  className="p-1.5 rounded-lg hover:bg-[#B07A7A]/10 text-[#6B6880] hover:text-[#B07A7A] transition-colors"
                >
                  <TrashIcon size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* ---- time records ---- */}
      <Card>
        <h2 className="text-lg font-semibold mb-4 text-[#E8E6F0]">时间记录</h2>
        {records.length === 0 ? (
          <p className="text-sm text-[#6B6880] text-center py-4">暂无计时记录</p>
        ) : (
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {records.map((r) => (
              <div
                key={r.id}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#16161F] transition-colors text-sm"
              >
                <span className="text-[#6B6880] w-24 flex-shrink-0">{formatDate(r.startTime)}</span>
                <span className="font-timer tabular-nums font-medium text-[#E8E6F0]">
                  {formatDuration(r.duration)}
                </span>
                <span
                  className="text-xs px-1.5 py-0.5 rounded bg-[#16161F] text-[#6B6880] border border-[#1E1E2A]"
                >
                  {r.mode === "POMODORO" ? "POMO" : "TIMER"}
                </span>
                {r.isManual && (
                  <span className="text-xs text-[#C5A059]">手动</span>
                )}
                {r.note && (
                  <span className="text-xs text-[#6B6880] truncate flex-1">{r.note}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* ---- new subproject dialog ---- */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader title="新建子项目" description={`为 "${project.name}" 添加子项目`} />
        <Input
          label="子项目名称"
          placeholder="例如：线性代数"
          value={subName}
          onChange={(e) => setSubName(e.target.value)}
          maxLength={50}
        />
        <DialogFooter>
          <Button variant="secondary" onClick={() => setDialogOpen(false)}>
            取消
          </Button>
          <Button onClick={handleCreateSub} disabled={!subName.trim()}>
            创建
          </Button>
        </DialogFooter>
      </Dialog>

      {/* ---- archive / delete confirm ---- */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogHeader
          title={confirmAction === "archive" ? (project.isArchived ? "取消归档" : "归档项目") : "删除项目"}
          description={
            confirmAction === "archive"
              ? project.isArchived
                ? "取消归档后项目将重新出现在项目列表中。"
                : "归档后项目将从主页隐藏，可在归档区域查看。"
              : "删除的项目会保留在回收站中30天，之后自动清理。"
          }
        />
        <DialogFooter>
          <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
            取消
          </Button>
          <Button
            variant={confirmAction === "delete" ? "danger" : "primary"}
            onClick={handleConfirm}
          >
            确认
          </Button>
        </DialogFooter>
      </Dialog>
    </motion.div>
  );
}

export default function ProjectDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="p-4 md:p-6 max-w-2xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-[#16161F] rounded w-48" />
            <div className="h-32 bg-[#16161F] rounded-xl" />
          </div>
        </div>
      }
    >
      <ProjectDetailContent />
    </Suspense>
  );
}
