"use client";
import { motion } from "framer-motion";
import { Dialog, DialogHeader, DialogFooter } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { formatDuration } from "@/lib/timer-utils";
import type { TimerMode } from "@/types";
import { useState } from "react";

interface RecordSummaryProps {
  open: boolean;
  onClose: () => void;
  projectName: string;
  projectIcon: string;
  projectColor: string;
  duration: number;
  mode: TimerMode;
  startTime: string;
  endTime: string;
  note: string;
  onNoteChange: (note: string) => void;
  onSave: () => void;
}

export function RecordSummaryDialog({
  open, onClose, projectName, projectIcon, projectColor, duration, mode,
  startTime, endTime, note, onNoteChange, onSave,
}: RecordSummaryProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="space-y-4"
      >
        <DialogHeader
          title="✅ 专注记录"
          description="记录已保存，可以添加备注"
        />

        <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
          <span className="text-2xl">{projectIcon}</span>
          <div className="flex-1">
            <p className="font-semibold text-slate-900 dark:text-slate-100">{projectName}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: projectColor }} />
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {mode === "STOPWATCH" ? "⏱️ 正计时" : "🍅 番茄钟"}
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold font-timer tabular-nums text-slate-900 dark:text-slate-100">
              {formatDuration(duration)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50">
            <p className="text-slate-500 dark:text-slate-400 text-xs">开始时间</p>
            <p className="font-medium text-slate-900 dark:text-slate-100 tabular-nums">
              {new Date(startTime).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
          <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50">
            <p className="text-slate-500 dark:text-slate-400 text-xs">结束时间</p>
            <p className="font-medium text-slate-900 dark:text-slate-100 tabular-nums">
              {new Date(endTime).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
        </div>

        <Input
          label="备注（选填）"
          placeholder="记录一下这次专注的感受..."
          value={note}
          onChange={e => onNoteChange(e.target.value)}
          maxLength={200}
        />

        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>关闭</Button>
          <Button onClick={onSave}>💾 保存</Button>
        </DialogFooter>
      </motion.div>
    </Dialog>
  );
}
