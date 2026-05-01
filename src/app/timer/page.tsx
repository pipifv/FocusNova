"use client";
import { useEffect, useState, useMemo, Suspense, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTimer } from "@/hooks/useTimer";
import { useTimerSync } from "@/hooks/useTimerSync";
import { useProjectStore } from "@/stores/project-store";
import { Button } from "@/components/ui/Button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { LongPressButton } from "@/components/ui/LongPressButton";
import { RecordSummaryDialog } from "@/components/timer/RecordSummaryDialog";
import { TimerSidebar } from "@/components/layout/TimerSidebar";
import { formatDuration } from "@/lib/timer-utils";
import { useSearchParams } from "next/navigation";
import type { TimerMode } from "@/types";

function TimerDigit({ value }: { value: string }) {
  return (
    <motion.span
      key={value}
      initial={{ scale: 1 }}
      animate={{ scale: [1, 1.02, 1] }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="inline-block tabular-nums"
    >
      {value}
    </motion.span>
  );
}

function TimerContent() {
  const searchParams = useSearchParams();
  const timer = useTimer();
  useTimerSync();
  const { projects, loadProjects } = useProjectStore();
  const [mode, setMode] = useState<TimerMode>("STOPWATCH");
  const [displayTime, setDisplayTime] = useState("00:00:00");
  const [showSummary, setShowSummary] = useState(false);
  const [recordNote, setRecordNote] = useState("");
  const [lastRecord, setLastRecord] = useState<{
    projectId: string; projectName: string; projectIcon: string; projectColor: string;
    duration: number; mode: TimerMode; startTime: string; endTime: string;
  } | null>(null);

  useEffect(() => { loadProjects(); }, []);

  const activeProjects = useMemo(
    () => projects.filter(p => !p.deletedAt && !p.isArchived),
    [projects]
  );

  useEffect(() => {
    const presetProjectId = searchParams.get("projectId");
    if (presetProjectId && !timer.projectId) {
      const project = projects.find(p => p.id === presetProjectId);
      if (project) timer.start(project.id, project.name, mode);
    }
  }, [projects]);

  useEffect(() => {
    if (timer.status !== "running") {
      const secs = timer.elapsedBeforePause;
      setDisplayTime(formatDuration(secs, true));
      return;
    }
    const interval = setInterval(() => {
      const { elapsed } = timer.tick(Date.now());
      setDisplayTime(formatDuration(elapsed, true));
    }, 200);
    return () => clearInterval(interval);
  }, [timer.status, timer.elapsedBeforePause, timer.startTime]);

  const selectedProject = projects.find(p => p.id === timer.projectId);

  const handleSelectProject = useCallback(async (id: string, name: string) => {
    if (timer.status === "idle") {
      timer.start(id, name, mode);
      setDisplayTime("00:00:00");
      return;
    }
    if (timer.status === "running" || timer.status === "paused") {
      const result = await timer.handleStop();
      if (result) {
        const endTime = new Date().toISOString();
        const startTime = new Date(Date.now() - result.duration * 1000).toISOString();
        setLastRecord({
          projectId: result.projectId,
          projectName: selectedProject?.name || timer.projectName || "",
          projectIcon: selectedProject?.icon || "📁",
          projectColor: selectedProject?.color || "#6366F1",
          duration: result.duration,
          mode: result.mode,
          startTime,
          endTime,
        });
        setRecordNote("");
        setShowSummary(true);
      }
      timer.start(id, name, mode);
      setDisplayTime("00:00:00");
    }
  }, [timer, mode, selectedProject]);

  const handleStop = useCallback(async () => {
    const result = await timer.handleStop();
    if (!result) return;
    const endTime = new Date().toISOString();
    const startTime = new Date(Date.now() - result.duration * 1000).toISOString();
    setLastRecord({
      projectId: result.projectId,
      projectName: selectedProject?.name || timer.projectName || "",
      projectIcon: selectedProject?.icon || "📁",
      projectColor: selectedProject?.color || "#6366F1",
      duration: result.duration,
      mode: result.mode,
      startTime,
      endTime,
    });
    setRecordNote("");
    setShowSummary(true);
  }, [timer, selectedProject]);

  const handleSaveRecord = useCallback(async () => {
    if (!lastRecord) return;
    const { timeRecordRepo } = await import("@/lib/data-layer");
    const records = await timeRecordRepo.getAll();
    const existing = records.find(
      r => r.startTime === lastRecord.startTime && r.projectId === lastRecord.projectId
    );
    if (existing) {
      await import("@/lib/db").then(m => m.db.timeRecords.update(existing.id, { note: recordNote }));
    }
    setShowSummary(false);
    setRecordNote("");
    setLastRecord(null);
  }, [lastRecord, recordNote]);

  return (
    <div className="flex h-full">
      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
        className="flex-1 p-4 md:p-6 max-w-lg mx-auto space-y-6"
      >
        <AnimatePresence mode="wait">
          {timer.status === "idle" ? (
            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              <div className="text-center">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">⏱️ 开始专注</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">从右侧选择项目开始计时</p>
              </div>

              {!timer.projectId && (
                <div className="flex items-center justify-center p-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                  <p className="text-sm text-slate-400">👈 请在右侧选择项目</p>
                </div>
              )}

              <Tabs defaultValue="STOPWATCH">
                <TabsList className="w-full justify-center">
                  <TabsTrigger value="STOPWATCH" className="cursor-pointer" onClick={() => setMode("STOPWATCH")}>
                    ⏱️ 正计时
                  </TabsTrigger>
                  <TabsTrigger value="POMODORO" className="cursor-pointer" onClick={() => setMode("POMODORO")}>
                    🍅 番茄钟
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <Button size="lg" className="w-full" disabled={!timer.projectId}
                onClick={() => timer.start(selectedProject?.id || "", selectedProject?.name || "", mode)}>
                开始专注
              </Button>
            </motion.div>
          ) : (
            <motion.div key="running" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6 text-center">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {selectedProject?.icon} {selectedProject?.name}
                </p>
                {timer.mode === "POMODORO" && (
                  <span className={`inline-block mt-1 px-3 py-0.5 rounded-full text-xs font-medium ${
                    timer.pomodoroPhase === "work"
                      ? "bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-300"
                      : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300"
                  }`}>
                    {timer.pomodoroPhase === "work" ? "🍅 工作中" : "☕ 休息中"}
                  </span>
                )}
              </div>

              <div className="font-timer text-6xl md:text-8xl font-bold text-slate-900 dark:text-slate-100 tracking-tight select-none">
                {displayTime.split("").map((char, i) => (
                  <TimerDigit key={i} value={char} />
                ))}
              </div>

              {timer.mode === "POMODORO" && (
                <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${timer.pomodoroPhase === "work" ? "bg-rose-500" : "bg-emerald-500"}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${(() => {
                      const { elapsed, phaseDuration } = timer.tick(Date.now());
                      return phaseDuration > 0 ? Math.min((elapsed / phaseDuration) * 100, 100) : 0;
                    })()}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              )}

              <div className="flex flex-col gap-3">
                {timer.status === "running" ? (
                  <Button variant="secondary" size="lg" onClick={timer.pause}>⏸️ 暂停</Button>
                ) : (
                  <Button size="lg" onClick={timer.resume}>▶️ 继续</Button>
                )}
                <LongPressButton
                  onClick={handleStop}
                  duration={2000}
                  className="w-full py-4 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold text-lg"
                >
                  ⏹️ 停止
                </LongPressButton>
                {timer.mode === "POMODORO" && timer.pomodoroPhase === "break" && (
                  <Button variant="ghost" onClick={timer.skipBreak}>⏭️ 跳过休息</Button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <TimerSidebar
        activeProjectId={timer.projectId}
        onSelect={handleSelectProject}
      />

      {lastRecord && (
        <RecordSummaryDialog
          open={showSummary}
          onClose={() => { setShowSummary(false); setRecordNote(""); }}
          projectName={lastRecord.projectName}
          projectIcon={lastRecord.projectIcon}
          projectColor={lastRecord.projectColor}
          duration={lastRecord.duration}
          mode={lastRecord.mode}
          startTime={lastRecord.startTime}
          endTime={lastRecord.endTime}
          note={recordNote}
          onNoteChange={setRecordNote}
          onSave={handleSaveRecord}
        />
      )}
    </div>
  );
}

export default function TimerPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64"><div className="animate-pulse text-slate-400">加载中...</div></div>}>
      <TimerContent />
    </Suspense>
  );
}
