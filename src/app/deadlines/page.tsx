"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogHeader, DialogFooter } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { ProjectIcon } from "@/components/ui/ProjectIcon";
import { deadlineRepo } from "@/lib/data-layer";
import { useProjectStore } from "@/stores/project-store";
import { isPast, format, differenceInCalendarDays } from "date-fns";
import type { DeadlineRow } from "@/types";

/* ── SVG icons ───────────────────────────────────────── */

function ClockIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

/* ── DeadlineCard ─────────────────────────────────────── */

interface ProjectInfo {
  id: string;
  name: string;
  color: string;
  icon: string;
}

function DeadlineCard({
  deadline,
  project,
  onToggle,
  onDelete,
}: {
  deadline: DeadlineRow;
  project: ProjectInfo | undefined;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const now = new Date();
  const due = new Date(deadline.dueDate);
  const overdue = !deadline.isCompleted && isPast(due);
  const dayDiff = differenceInCalendarDays(due, now);
  const priorityLabels = ["", "普通", "重要", "紧急"];

  const countdownText = deadline.isCompleted
    ? "已完成"
    : dayDiff > 0
      ? `剩余 ${dayDiff} 天`
      : dayDiff === 0
        ? "今天截止"
        : `已过期 ${Math.abs(dayDiff)} 天`;

  return (
    <Card
      className={`p-6 ${overdue ? "border-[#B07A7A]/30 bg-[#B07A7A]/5" : ""}`}
      hover={false}
    >
      <div className="flex gap-5">
        {/* checkbox */}
        <div className="flex-shrink-0 pt-1">
          <input
            type="checkbox"
            checked={deadline.isCompleted}
            onChange={() => onToggle(deadline.id)}
            className="w-5 h-5 rounded accent-[#C5A059] cursor-pointer"
          />
        </div>

        {/* countdown */}
        <div className="flex-shrink-0 flex flex-col items-center min-w-[60px]">
          {deadline.isCompleted ? (
            <span className="text-sm text-[#6B6880] pt-0.5">已完成</span>
          ) : (
            <>
              <span
                className={`text-3xl font-timer tabular-nums leading-tight ${
                  overdue ? "text-[#B07A7A]" : "text-[#E8E6F0]"
                }`}
              >
                {Math.abs(dayDiff)}
              </span>
              <span
                className={`text-xs mt-0.5 ${
                  overdue ? "text-[#B07A7A]" : "text-[#6B6880]"
                }`}
              >
                DAYS
              </span>
            </>
          )}
        </div>

        {/* details */}
        <div className="flex-1 min-w-0">
          {/* title + delete */}
          <div className="flex items-start justify-between gap-3">
            <h3
              className={`text-base font-medium truncate ${
                deadline.isCompleted
                  ? "line-through text-[#6B6880]"
                  : "text-[#E8E6F0]"
              }`}
            >
              {deadline.title}
            </h3>
            <button
              onClick={() => onDelete(deadline.id)}
              className="text-[#6B6880] hover:text-[#B07A7A] transition-colors p-1 flex-shrink-0"
            >
              <TrashIcon />
            </button>
          </div>

          {/* meta info row */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm text-[#6B6880]">
            <span>
              截止日期: {format(due, "yyyy-MM-dd")}
            </span>
            {project && (
              <span className="inline-flex items-center gap-1">
                <ProjectIcon name={project.icon} color={project.color} size={14} />
                <span className="text-[#E8E6F0]">{project.name}</span>
              </span>
            )}
            <span>
              创建于 {format(new Date(deadline.createdAt), "yyyy-MM-dd")}
            </span>
          </div>

          {/* badges row */}
          <div className="flex items-center gap-2 mt-2">
            {deadline.priority > 1 && (
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  deadline.priority === 2
                    ? "text-[#C5A059] bg-[#C5A059]/10"
                    : "text-[#B07A7A] bg-[#B07A7A]/10"
                }`}
              >
                {priorityLabels[deadline.priority]}
              </span>
            )}
            <span
              className={`text-xs ${
                overdue && !deadline.isCompleted
                  ? "text-[#B07A7A] font-medium"
                  : deadline.isCompleted
                    ? "text-[#7B9B8A]"
                    : dayDiff > 0
                      ? "text-[#7B9B8A]"
                      : "text-[#C5A059]"
              }`}
            >
              {countdownText}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}

/* ── Page ────────────────────────────────────────────── */

export default function DeadlinesPage() {
  const { projects, loadProjects } = useProjectStore();
  const [deadlines, setDeadlines] = useState<DeadlineRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState(1);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [tab, setTab] = useState("active");

  useEffect(() => {
    loadProjects();
  }, []);

  const loadDeadlines = async () => {
    setLoading(true);
    const all = await deadlineRepo.getAll();
    setDeadlines(all);
    setLoading(false);
  };
  useEffect(() => {
    loadDeadlines();
  }, []);

  const handleCreate = async () => {
    if (!title.trim() || !dueDate) return;
    await deadlineRepo.create({
      projectId,
      title: title.trim(),
      dueDate: new Date(dueDate).toISOString(),
      priority,
      isCompleted: false,
      reminderAt: null,
      note,
    });
    setTitle("");
    setDueDate("");
    setPriority(1);
    setProjectId(null);
    setNote("");
    setDialogOpen(false);
    loadDeadlines();
  };

  const handleToggle = async (id: string) => {
    const d = deadlines.find((dl) => dl.id === id);
    if (!d) return;
    await deadlineRepo.update(id, { isCompleted: !d.isCompleted });
    loadDeadlines();
  };

  const handleDelete = async (id: string) => {
    await deadlineRepo.delete(id);
    loadDeadlines();
  };

  const filtered = deadlines.filter((d) =>
    tab === "active" ? !d.isCompleted : d.isCompleted,
  );
  const activeProjects = projects.filter((p) => !p.deletedAt && !p.isArchived);
  const projectMap = activeProjects.map((p) => ({
    id: p.id,
    name: p.name,
    color: p.color,
    icon: p.icon,
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="p-4 md:p-6 space-y-6 max-w-2xl mx-auto"
    >
      {/* header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#E8E6F0]">
          <span className="inline-flex items-center gap-2">
            <ClockIcon size={20} />
            截止日期
          </span>
        </h1>
        <Button onClick={() => setDialogOpen(true)}>
          <PlusIcon />
          新建
        </Button>
      </div>

      {/* tabs */}
      <Tabs key={tab} defaultValue={tab}>
        <TabsList>
          <TabsTrigger value="active" onClick={() => setTab("active")}>
            进行中
          </TabsTrigger>
          <TabsTrigger value="completed" onClick={() => setTab("completed")}>
            已完成
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* content */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl border border-[#1E1E2A] p-6 bg-[#111118] animate-pulse"
            >
              <div className="flex gap-5">
                <div className="w-5 h-5 rounded bg-[#1E1E2A]" />
                <div className="w-[60px] space-y-1">
                  <div className="h-8 w-10 bg-[#1E1E2A] rounded" />
                  <div className="h-3 w-8 bg-[#1E1E2A] rounded" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="h-5 w-3/4 bg-[#1E1E2A] rounded" />
                  <div className="h-4 w-1/2 bg-[#1E1E2A] rounded" />
                  <div className="flex gap-2">
                    <div className="h-5 w-12 bg-[#1E1E2A] rounded-full" />
                    <div className="h-5 w-16 bg-[#1E1E2A] rounded-full" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="clock"
          title={tab === "active" ? "暂无进行中的截止日期" : "暂无已完成的截止日期"}
          description={
            tab === "active"
              ? "添加一个截止日期来追踪重要事件"
              : "完成截止日期后会出现在这里"
          }
          action={
            tab === "active"
              ? { label: "新建截止日期", onClick: () => setDialogOpen(true) }
              : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((d) => (
            <DeadlineCard
              key={d.id}
              deadline={d}
              project={projectMap.find((p) => p.id === d.projectId)}
              onToggle={handleToggle}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* create dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader title="新建截止日期" description="添加重要的时间节点" />
        <div className="space-y-4">
          <Input
            label="标题"
            placeholder="例如：考研初试"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={100}
          />
          <Input
            label="截止日期"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
          <div>
            <label className="block text-sm font-medium text-[#E8E6F0] mb-1">
              优先级
            </label>
            <div className="flex gap-2 mt-1">
              {[1, 2, 3].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                    priority === p
                      ? "bg-[#C5A059] text-[#08080D]"
                      : "bg-[#16161F] text-[#6B6880] border border-[#1E1E2A] hover:text-[#E8E6F0]"
                  }`}
                >
                  {["普通", "重要", "紧急"][p - 1]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#E8E6F0] mb-1">
              关联项目（选填）
            </label>
            <select
              value={projectId ?? ""}
              onChange={(e) => setProjectId(e.target.value || null)}
              className="w-full mt-1 px-3 py-2 rounded-lg border border-[#1E1E2A] bg-[#16161F] text-[#E8E6F0] text-sm min-h-[44px] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/50 focus:border-transparent transition-shadow"
            >
              <option value="">不关联</option>
              {activeProjects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="备注（选填）"
            placeholder=""
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={500}
          />
        </div>
        <DialogFooter>
          <Button variant="secondary" onClick={() => setDialogOpen(false)}>
            取消
          </Button>
          <Button onClick={handleCreate} disabled={!title.trim() || !dueDate}>
            创建
          </Button>
        </DialogFooter>
      </Dialog>
    </motion.div>
  );
}
