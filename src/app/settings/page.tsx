"use client";
import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useTimerStore } from "@/stores/timer-store";
import { db } from "@/lib/db";

export default function SettingsPage() {
  const pomodoroWorkDuration = useTimerStore(s => s.pomodoroWorkDuration);
  const pomodoroBreakDuration = useTimerStore(s => s.pomodoroBreakDuration);
  const setPomodoroWork = useTimerStore(s => s.setPomodoroWorkDuration);
  const setPomodoroBreak = useTimerStore(s => s.setPomodoroBreakDuration);
  const [clearConfirm, setClearConfirm] = useState(false);
  const [importStrategy, setImportStrategy] = useState<"merge" | "overwrite">("merge");
  const [importConfirm, setImportConfirm] = useState(false);
  const [importData, setImportData] = useState<Record<string, unknown> | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  const handleExport = async () => {
    try {
      const data = {
        version: "2.0",
        exportedAt: new Date().toISOString(),
        projects: await db.projects.toArray(),
        timeRecords: await db.timeRecords.toArray(),
        notes: await db.notes.toArray(),
        deadlines: await db.deadlines.toArray(),
      };
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `MindNova_备份_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("数据已导出");
    } catch { showToast("导出失败"); }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (!data.projects || !data.timeRecords) { showToast("无效的备份文件"); return; }
        setImportData(data);
        setImportConfirm(true);
      } catch { showToast("无法解析 JSON 文件"); }
    };
    reader.readAsText(file);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleImportConfirm = async () => {
    if (!importData) return;
    try {
      if (importStrategy === "overwrite") {
        await db.projects.clear();
        await db.timeRecords.clear();
        await db.notes.clear();
        await db.deadlines.clear();
      }
      if (importData.projects) await db.projects.bulkPut(importData.projects as never[]);
      if (importData.timeRecords) await db.timeRecords.bulkPut(importData.timeRecords as never[]);
      if (importData.notes) await db.notes.bulkPut(importData.notes as never[]);
      if (importData.deadlines) await db.deadlines.bulkPut(importData.deadlines as never[]);
      showToast("数据已导入，刷新页面生效");
      setImportConfirm(false);
    } catch { showToast("导入失败"); }
  };

  const handleClearAll = async () => {
    await db.projects.clear();
    await db.timeRecords.clear();
    await db.notes.clear();
    await db.deadlines.clear();
    await db.delete();
    localStorage.clear();
    showToast("数据已清空，刷新页面生效");
    setClearConfirm(false);
  };

  const SettingsIcon = ({ d }: { d: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C5A059" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
      className="p-4 md:p-6 space-y-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-[#E8E6F0]">设置</h1>

      <Card>
        <h2 className="text-lg font-semibold mb-4 text-[#E8E6F0]">番茄钟默认设置</h2>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-[#E8E6F0]">工作时长：{pomodoroWorkDuration} 分钟</label>
            <input type="range" min={15} max={60} step={5} value={pomodoroWorkDuration}
              onChange={e => setPomodoroWork(Number(e.target.value))}
              className="w-full mt-1 accent-[#C5A059]" />
            <div className="flex justify-between text-xs text-[#6B6880]"><span>15min</span><span>60min</span></div>
          </div>
          <div>
            <label className="text-sm font-medium text-[#E8E6F0]">休息时长：{pomodoroBreakDuration} 分钟</label>
            <input type="range" min={1} max={15} step={1} value={pomodoroBreakDuration}
              onChange={e => setPomodoroBreak(Number(e.target.value))}
              className="w-full mt-1 accent-[#C5A059]" />
            <div className="flex justify-between text-xs text-[#6B6880]"><span>1min</span><span>15min</span></div>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold mb-4 text-[#E8E6F0]">数据管理</h2>
        <div className="space-y-3">
          <Button variant="secondary" onClick={handleExport} className="w-full">
            <SettingsIcon d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M7 10l5 5 5-5 M12 15V3" />
            <span className="ml-2">导出 JSON 备份</span>
          </Button>
          <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleImportFile} />
          <Button variant="secondary" onClick={() => fileRef.current?.click()} className="w-full">
            <SettingsIcon d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M17 8l-5-5-5 5 M12 3v12" />
            <span className="ml-2">导入 JSON 备份</span>
          </Button>
          <Button variant="danger" onClick={() => setClearConfirm(true)} className="w-full">清空所有数据</Button>
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold mb-2 text-[#E8E6F0]">关于</h2>
        <p className="text-sm text-[#6B6880]">MindNova v2.0 — 让每一次专注都化作星辰</p>
      </Card>

      <Modal open={clearConfirm} onOpenChange={setClearConfirm} title="确认清空" onConfirm={handleClearAll} variant="danger" confirmLabel="清空所有数据">
        此操作不可恢复。所有项目、时间记录、笔记、截止日期将被永久删除。建议先导出备份。
      </Modal>

      <Modal open={importConfirm} onOpenChange={setImportConfirm} title="导入数据" onConfirm={handleImportConfirm} confirmLabel="开始导入">
        <div className="space-y-3">
          <p className="text-sm text-[#6B6880]">选择导入方式：</p>
          <div className="flex gap-3">
            {(["merge", "overwrite"] as const).map(s => (
              <button key={s} onClick={() => setImportStrategy(s)}
                className={`px-3 py-2 rounded-lg text-sm ${importStrategy === s ? "bg-[#C5A059] text-[#08080D]" : "bg-[#111118] text-[#E8E6F0]"}`}>
                {s === "merge" ? "合并" : "覆盖"}
              </button>
            ))}
          </div>
        </div>
      </Modal>

      {toast && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-[#E8E6F0] text-[#08080D] px-4 py-2 rounded-lg shadow-lg text-sm z-50">
          {toast}
        </motion.div>
      )}
    </motion.div>
  );
}
