"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogHeader, DialogFooter } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { deadlineRepo } from "@/lib/data-layer";
import { useProjectStore } from "@/stores/project-store";
import { formatDistanceToNow, isPast, format } from "date-fns";
import { zhCN } from "date-fns/locale";
import type { DeadlineRow } from "@/types";

function DeadlineItem({ deadline, projects, onToggle, onDelete }: {
  deadline: DeadlineRow; projects: { id: string; name: string; color: string }[];
  onToggle: (id: string) => void; onDelete: (id: string) => void;
}) {
  const overdue = !deadline.isCompleted && isPast(new Date(deadline.dueDate));
  const project = projects.find(p => p.id === deadline.projectId);
  const priorityLabels = ["", "普通", "重要", "紧急"];
  const priorityColors = ["", "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
    "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
    "bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-300"];

  return (
    <div className={`flex items-center gap-3 p-3 rounded-lg border ${overdue ? "border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/30" : "border-slate-200 dark:border-slate-800"}`}>
      <input type="checkbox" checked={deadline.isCompleted} onChange={() => onToggle(deadline.id)}
        className="w-5 h-5 rounded accent-indigo-600 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium truncate ${deadline.isCompleted ? "line-through text-slate-400" : "text-slate-900 dark:text-slate-100"}`}>
          {deadline.title}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <span className={`text-xs ${overdue && !deadline.isCompleted ? "text-rose-600 dark:text-rose-400 font-medium" : "text-slate-500 dark:text-slate-400"}`}>
            {deadline.isCompleted ? "已完成" : formatDistanceToNow(new Date(deadline.dueDate), { addSuffix: true, locale: zhCN })}
          </span>
          {deadline.priority > 1 && <span className={`text-xs px-1.5 py-0.5 rounded ${priorityColors[deadline.priority]}`}>{priorityLabels[deadline.priority]}</span>}
          {project && <span className="text-xs text-slate-400">· {project.name}</span>}
        </div>
      </div>
      <button onClick={() => onDelete(deadline.id)} className="text-slate-400 hover:text-rose-500 transition-colors text-sm p-1">🗑️</button>
    </div>
  );
}

export default function DeadlinesPage() {
  const { projects, loadProjects } = useProjectStore();
  const [deadlines, setDeadlines] = useState<DeadlineRow[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState(1);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [tab, setTab] = useState("active");

  useEffect(() => { loadProjects(); }, []);

  const loadDeadlines = async () => {
    const all = await deadlineRepo.getAll();
    setDeadlines(all);
  };
  useEffect(() => { loadDeadlines(); }, []);

  const handleCreate = async () => {
    if (!title.trim() || !dueDate) return;
    await deadlineRepo.create({
      projectId, title: title.trim(), dueDate: new Date(dueDate).toISOString(),
      priority, isCompleted: false, reminderAt: null, note,
    });
    setTitle(""); setDueDate(""); setPriority(1); setProjectId(null); setNote("");
    setDialogOpen(false);
    loadDeadlines();
  };

  const handleToggle = async (id: string) => {
    const d = deadlines.find(dl => dl.id === id);
    if (!d) return;
    await deadlineRepo.update(id, { isCompleted: !d.isCompleted });
    loadDeadlines();
  };

  const handleDelete = async (id: string) => {
    await deadlineRepo.delete(id);
    loadDeadlines();
  };

  const filtered = deadlines.filter(d => tab === "active" ? !d.isCompleted : d.isCompleted);
  const activeProjects = projects.filter(p => !p.deletedAt && !p.isArchived);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
      className="p-4 md:p-6 space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">⏰ 截止日期</h1>
        <Button onClick={() => setDialogOpen(true)}>+ 新建</Button>
      </div>

      <Tabs defaultValue={tab}>
        <TabsList>
          <TabsTrigger value="active" onClick={() => setTab("active")}>进行中</TabsTrigger>
          <TabsTrigger value="completed" onClick={() => setTab("completed")}>已完成</TabsTrigger>
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <EmptyState icon="⏰" title="暂无截止日期" description="添加一个截止日期来追踪重要事件" action={{ label: "新建截止日期", onClick: () => setDialogOpen(true) }} />
      ) : (
        <div className="space-y-2">
          {filtered.map(d => (
            <DeadlineItem key={d.id} deadline={d} projects={activeProjects.map(p => ({ id: p.id, name: p.name, color: p.color }))}
              onToggle={handleToggle} onDelete={handleDelete} />
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader title="新建截止日期" description="添加重要的时间节点" />
        <div className="space-y-4">
          <Input label="标题" placeholder="例如：考研初试" value={title} onChange={e => setTitle(e.target.value)} maxLength={100} />
          <Input label="截止日期" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">优先级</label>
            <div className="flex gap-2 mt-1">
              {[1, 2, 3].map(p => (
                <button key={p} onClick={() => setPriority(p)}
                  className={`px-3 py-1.5 rounded-lg text-sm ${priority === p ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"}`}>
                  {["普通", "重要", "紧急"][p - 1]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">关联项目（选填）</label>
            <select value={projectId ?? ""} onChange={e => setProjectId(e.target.value || null)}
              className="w-full mt-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm">
              <option value="">不关联</option>
              {activeProjects.map(p => <option key={p.id} value={p.id}>{p.icon} {p.name}</option>)}
            </select>
          </div>
          <Input label="备注（选填）" placeholder="" value={note} onChange={e => setNote(e.target.value)} maxLength={500} />
        </div>
        <DialogFooter>
          <Button variant="secondary" onClick={() => setDialogOpen(false)}>取消</Button>
          <Button onClick={handleCreate} disabled={!title.trim() || !dueDate}>创建</Button>
        </DialogFooter>
      </Dialog>
    </motion.div>
  );
}
