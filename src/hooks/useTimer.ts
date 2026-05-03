"use client";
import { useEffect, useCallback } from "react";
import { useTimerStore } from "@/stores/timer-store";
import { useProjectStore } from "@/stores/project-store";
import { timeRecordRepo } from "@/lib/data-layer";
import { sendNotification, requestNotificationPermission } from "@/lib/notification";
import { useRefreshStore } from "@/stores/refresh-store";

export function useTimer() {
  const store = useTimerStore();
  const stop = useTimerStore(s => s.stop);
  const switchProject = useTimerStore(s => s.switchProject);
  const addFocusTime = useProjectStore(s => s.addFocusTime);
  const notifyRecordSaved = useRefreshStore(s => s.notifyRecordSaved);

  useEffect(() => { requestNotificationPermission(); }, []);

  useEffect(() => {
    if (store.status !== "running") return;
    const interval = setInterval(async () => {
      const { elapsed, phaseDuration } = store.tick(Date.now());
      if (store.mode === "POMODORO" && elapsed >= phaseDuration) {
        if (store.pomodoroPhase === "work") {
          const result = store.stop();
          if (result && result.duration >= 60) {
            await timeRecordRepo.create({
              projectId: result.projectId,
              startTime: new Date(Date.now() - result.duration * 1000).toISOString(),
              endTime: new Date().toISOString(),
              duration: result.duration, mode: "POMODORO", isManual: false, note: "",
            });
            await addFocusTime(result.projectId, result.duration);
            notifyRecordSaved();
          }
          store.start(store.projectId!, store.projectName!, "POMODORO");
          store.switchToBreak();
          sendNotification("🍅 工作阶段完成！", "休息一下吧～");
        } else {
          store.switchToWork();
          sendNotification("🍅 休息结束！", "继续加油💪");
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [store.status, store.pomodoroPhase, store.mode]);

  const handleStop = useCallback(async () => {
    const result = stop();
    if (!result || result.duration < 60) return null;
    await timeRecordRepo.create({
      projectId: result.projectId,
      startTime: new Date(Date.now() - result.duration * 1000).toISOString(),
      endTime: new Date().toISOString(),
      duration: result.duration, mode: result.mode, isManual: false, note: "",
    });
    await addFocusTime(result.projectId, result.duration);
    notifyRecordSaved();
    return result;
  }, [stop, addFocusTime, notifyRecordSaved]);

  return { ...store, handleStop, switchProject };
}
