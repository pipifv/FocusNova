"use client";
import { useEffect, useState, Suspense, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTimer } from "@/hooks/useTimer";
import { useTimerSync } from "@/hooks/useTimerSync";
import { useProjectStore } from "@/stores/project-store";
import { useTimerStore } from "@/stores/timer-store";
import { Button } from "@/components/ui/Button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { LongPressButton } from "@/components/ui/LongPressButton";
import { RecordSummaryDialog } from "@/components/timer/RecordSummaryDialog";
import { ProjectIcon } from "@/components/ui/ProjectIcon";
import { ProjectGrid } from "@/components/timer/ProjectGrid";
import { CollapsibleProjectPanel } from "@/components/timer/CollapsibleProjectPanel";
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
  const pomodoroWorkDuration = useTimerStore(s => s.pomodoroWorkDuration);
  const pomodoroBreakDuration = useTimerStore(s => s.pomodoroBreakDuration);
  const setPomodoroWork = useTimerStore(s => s.setPomodoroWorkDuration);
  const setPomodoroBreak = useTimerStore(s => s.setPomodoroBreakDuration);
  const [mode, setMode] = useState<TimerMode>("STOPWATCH");
  const [displayTime, setDisplayTime] = useState("00:00:00");
  const [showSummary, setShowSummary] = useState(false);
  const [recordNote, setRecordNote] = useState("");
  const [expandedProject, setExpandedProject] = useState<string | null>(null);
  const [projectPanelCollapsed, setProjectPanelCollapsed] = useState(false);
  const [userToggledPanel, setUserToggledPanel] = useState(false);
  const [lastRecord, setLastRecord] = useState<{
    projectId: string; projectName: string; projectIcon: string; projectColor: string;
    duration: number; mode: TimerMode; startTime: string; endTime: string;
  } | null>(null);

  useEffect(() => { loadProjects(); }, []);

  const selectedProject = projects.find(p => p.id === timer.projectId);

  const isLocked = timer.status === "running" || timer.status === "paused";

  // Auto-collapse project panel when timer starts
  useEffect(() => {
    if (isLocked && !userToggledPanel) {
      setProjectPanelCollapsed(true);
    }
  }, [isLocked, userToggledPanel]);

  // Reset collapse state when timer returns to idle
  useEffect(() => {
    if (!isLocked) {
      setProjectPanelCollapsed(false);
      setUserToggledPanel(false);
    }
  }, [isLocked]);

  const handleTogglePanel = () => {
    setProjectPanelCollapsed(prev => !prev);
    setUserToggledPanel(true);
  };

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

  const handleSelectProject = useCallback(async (id: string, name: string, workMinutes?: number, breakMinutes?: number) => {
    if (workMinutes !== undefined && breakMinutes !== undefined) {
      setPomodoroWork(workMinutes);
      setPomodoroBreak(breakMinutes);
    }
    if (timer.status === "running" || timer.status === "paused") {
      timer.switchProject(id, name);
      return;
    }
    if (timer.status === "idle") {
      timer.start(id, name, mode);
      setDisplayTime("00:00:00");
      return;
    }
  }, [timer, mode, setPomodoroWork, setPomodoroBreak]);

  const handleStop = useCallback(async () => {
    const result = await timer.handleStop();
    if (!result) return;
    setLastRecord({
      projectId: result.projectId,
      projectName: selectedProject?.name || timer.projectName || "",
      projectIcon: selectedProject?.icon || "circle",
      projectColor: selectedProject?.color || "#8B7E74",
      duration: result.duration,
      mode: result.mode,
      startTime: new Date(Date.now() - result.duration * 1000).toISOString(),
      endTime: new Date().toISOString(),
    });
    setRecordNote("");
    setShowSummary(true);
    setExpandedProject(null);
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

  const timeParts = displayTime.split(":");

  return (
    <div className="flex flex-col h-full">
      {/* ── Upper 2/3: Timer display ── */}
      <div className="relative overflow-hidden" style={{ height: timer.status === "idle" ? "50%" : "60%" }}>
        {/* LOCK IN NOW watermark */}
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0"
          aria-hidden="true"
        >
          <span className="text-[8vw] md:text-[7vw] font-bold text-[#E8E6F0] opacity-[0.04] tracking-[0.2em] whitespace-nowrap font-timer">
            LOCK IN NOW
          </span>
        </div>

        <div className="relative z-10 flex flex-col items-center justify-center h-full gap-8 w-full max-w-2xl mx-auto px-4">
          {/* Mode tabs */}
          <div className="w-full">
            <Tabs defaultValue="STOPWATCH">
              <TabsList className="w-full">
                <TabsTrigger
                  value="STOPWATCH"
                  className={`flex-1 text-base py-3 cursor-pointer transition-all duration-200 ${
                    isLocked ? "opacity-40 pointer-events-none" : ""
                  }`}
                  onClick={() => { if (!isLocked) setMode("STOPWATCH"); }}
                >
                  正计时
                </TabsTrigger>
                <TabsTrigger
                  value="POMODORO"
                  className={`flex-1 text-base py-3 cursor-pointer transition-all duration-200 ${
                    isLocked ? "opacity-40 pointer-events-none" : ""
                  }`}
                  onClick={() => { if (!isLocked) setMode("POMODORO"); }}
                >
                  番茄钟
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <AnimatePresence mode="wait">
            {timer.status === "idle" ? (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center space-y-6">
                <h1 className="text-2xl font-bold header-gradient" style={{ WebkitTextFillColor: "transparent" }}>开始专注</h1>
                {selectedProject ? (
                  <div className="space-y-6">
                    <div className="flex items-center justify-center gap-2">
                      <ProjectIcon name={selectedProject.icon} color={selectedProject.color} size={24} />
                      <p className="text-lg font-medium text-[#E8E6F0]">{selectedProject.name}</p>
                    </div>
                    <Button size="lg" onClick={() => timer.start(selectedProject.id || "", selectedProject.name || "", mode)}>
                      开始专注
                    </Button>
                  </div>
                ) : (
                  <p className="text-sm text-[#6B6880]">在下方选择一个项目</p>
                )}
              </motion.div>
            ) : (
              <motion.div key="running" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center space-y-6 w-full">
                {selectedProject && (
                  <div className="flex items-center justify-center gap-2">
                    <ProjectIcon name={selectedProject.icon} color={selectedProject.color} size={20} />
                    <p className="text-sm text-[#6B6880]">{selectedProject.name}</p>
                  </div>
                )}

                {timer.mode === "POMODORO" && (
                  <span className={`inline-block px-3 py-0.5 rounded-full text-xs font-medium ${
                    timer.pomodoroPhase === "work"
                      ? "bg-[#B07A7A]/20 text-[#B07A7A]"
                      : "bg-[#7B9B8A]/20 text-[#7B9B8A]"
                  }`}>
                    {timer.pomodoroPhase === "work" ? "工作中" : "休息中"}
                  </span>
                )}

                <div className="font-timer text-7xl md:text-9xl font-bold text-[#E8E6F0] tracking-tight select-none" style={{ textShadow: "0 0 40px rgba(197,160,89,0.08)" }}>
                  <TimerDigit value={timeParts[0]} />
                  <span className="text-[#C5A059]">:</span>
                  <TimerDigit value={timeParts[1]} />
                  <span className="text-[#C5A059]">:</span>
                  <TimerDigit value={timeParts[2]} />
                </div>

                {timer.mode === "POMODORO" && (
                  <div className="w-full max-w-md mx-auto bg-[#16161F] rounded-full h-2 overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${timer.pomodoroPhase === "work" ? "bg-[#C5A059]" : "bg-[#7B9B8A]"}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${(() => {
                        const { elapsed, phaseDuration } = timer.tick(Date.now());
                        return phaseDuration > 0 ? Math.min((elapsed / phaseDuration) * 100, 100) : 0;
                      })()}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                )}

                <div className="flex flex-col items-center gap-3">
                  {timer.status === "running" ? (
                    <Button variant="secondary" size="lg" onClick={timer.pause}>暂停</Button>
                  ) : (
                    <Button size="lg" onClick={timer.resume}>继续</Button>
                  )}
                  <LongPressButton
                    onClick={handleStop}
                    duration={1000}
                    className="w-full max-w-xs py-4 rounded-xl bg-[#B07A7A] hover:bg-[#C08A8A] text-[#08080D] font-semibold text-lg"
                  >
                    停止
                  </LongPressButton>
                  {timer.mode === "POMODORO" && timer.pomodoroPhase === "break" && (
                    <Button variant="ghost" onClick={timer.skipBreak}>跳过休息</Button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Lower section: Project selection (collapsible) ── */}
      <div className="flex-1 bg-[#0A0A10] overflow-y-auto relative">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#1E1E2A] to-transparent" />
        <CollapsibleProjectPanel isCollapsed={projectPanelCollapsed} onToggle={handleTogglePanel}>
          <ProjectGrid
            mode={mode}
            projects={projects}
            selectedProjectId={timer.projectId}
            expandedProject={expandedProject}
            onSelectProject={handleSelectProject}
            onPresetClick={(id, name, workMinutes, breakMinutes) =>
              handleSelectProject(id, name, workMinutes, breakMinutes)
            }
            onToggleExpand={(id) => setExpandedProject(prev => prev === id ? null : id)}
            pomodoroWorkDuration={pomodoroWorkDuration}
            pomodoroBreakDuration={pomodoroBreakDuration}
          />
        </CollapsibleProjectPanel>
      </div>

      {/* Record summary dialog */}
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
    <Suspense fallback={<div className="flex items-center justify-center h-64"><div className="animate-pulse text-[#6B6880]">加载中...</div></div>}>
      <TimerContent />
    </Suspense>
  );
}
