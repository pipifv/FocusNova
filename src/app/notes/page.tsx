"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProjectIcon } from "@/components/ui/ProjectIcon";
import { noteRepo } from "@/lib/data-layer";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  addDays,
  subDays,
} from "date-fns";
import { zhCN } from "date-fns/locale";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), {
  ssr: false,
  loading: () => <div className="h-64 bg-[#111118] rounded-lg animate-pulse" />,
});

/* ── Mood options ──────────────────────────────────── */

const moodOptions = [
  {
    value: 1, label: "很差",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M8 15c1.5-2 4.5-2 8 0" />
        <line x1="9" y1="9" x2="9.01" y2="9" />
        <line x1="15" y1="9" x2="15.01" y2="9" />
      </svg>
    ),
  },
  {
    value: 2, label: "一般",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M8 14h8" />
        <line x1="9" y1="9" x2="9.01" y2="9" />
        <line x1="15" y1="9" x2="15.01" y2="9" />
      </svg>
    ),
  },
  {
    value: 3, label: "还行",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M8 14c.5.33 1.5 1 4 1s3.5-.67 4-1" />
        <line x1="9" y1="9" x2="9.01" y2="9" />
        <line x1="15" y1="9" x2="15.01" y2="9" />
      </svg>
    ),
  },
  {
    value: 4, label: "不错",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M8 14c1.5 1.5 4.5 1.5 8 0" />
        <path d="M8 10c.5 0 1 .5 1.5 1.5" strokeWidth="1" />
        <path d="M14.5 11.5C15 10.5 15.5 10 16 10" strokeWidth="1" />
        <path d="M9 14v.01" />
        <path d="M15 14v.01" />
      </svg>
    ),
  },
  {
    value: 5, label: "很棒",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M8 14c1.5 2 4.5 2 8 0" />
        <path d="M8 9l1 1" />
        <path d="M15 9l1 1" />
      </svg>
    ),
  },
];

/* ── Page ──────────────────────────────────────────── */

export default function NotesPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(format(new Date(), "yyyy-MM-dd"));
  const [noteDates, setNoteDates] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  // Editor state
  const [content, setContent] = useState("");
  const [mood, setMood] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [noteLoading, setNoteLoading] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

  /* ---- Load note dates ---- */
  useEffect(() => {
    (async () => {
      const notes = await noteRepo.getAllDates();
      setNoteDates(new Set(notes.map((n) => n.date)));
      setLoading(false);
    })();
  }, []);

  /* ---- Load note for selected date ---- */
  useEffect(() => {
    if (!selectedDate) return;
    (async () => {
      setNoteLoading(true);
      const note = await noteRepo.getByDate(selectedDate);
      setContent(note?.content || "");
      setMood(note?.mood ?? null);
      setNoteLoading(false);
    })();
  }, [selectedDate]);

  /* ---- Keyboard: arrows switch months ---- */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setCurrentMonth((prev) => subMonths(prev, 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setCurrentMonth((prev) => addMonths(prev, 1));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  /* ---- Mouse wheel: switch days (cross-month at boundaries) ---- */
  useEffect(() => {
    const el = calendarRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const currentDate = new Date(selectedDate);
      let newDate: Date;
      if (e.deltaY > 0) {
        newDate = addDays(currentDate, 1);
      } else {
        newDate = subDays(currentDate, 1);
      }
      const newDateKey = format(newDate, "yyyy-MM-dd");
      setSelectedDate(newDateKey);
      if (!isSameMonth(newDate, currentMonth)) {
        setCurrentMonth(newDate);
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [selectedDate, currentMonth]);

  /* ---- Save note ---- */
  const handleSave = useCallback(async () => {
    if (!selectedDate) return;
    setSaving(true);
    await noteRepo.upsert(selectedDate, { content, mood });
    setSaving(false);
    setSaved(true);
    setNoteDates((prev) => new Set([...prev, selectedDate]));
    setTimeout(() => setSaved(false), 2000);
  }, [selectedDate, content, mood]);

  /* ---- Export markdown ---- */
  const handleExport = useCallback(() => {
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `MindNova_笔记_${selectedDate}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }, [content, selectedDate]);

  /* ---- Keyboard: Ctrl+S to save ---- */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSave]);

  /* ---- Calendar calculation ---- */
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  const weekDays = ["一", "二", "三", "四", "五", "六", "日"];
  const today = format(new Date(), "yyyy-MM-dd");

  const displayDate = selectedDate
    ? `${selectedDate.slice(0, 4)} 年 ${parseInt(selectedDate.slice(5, 7))} 月 ${parseInt(selectedDate.slice(8, 10))} 日`
    : "";

  if (loading) {
    return (
      <div className="p-4 md:p-6 flex items-center justify-center h-full">
        <div className="animate-pulse h-96 bg-[#111118] rounded-xl w-full max-w-4xl" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="flex h-full"
    >
      {/* ── Left: Calendar (340px) ── */}
      <div
        ref={calendarRef}
        className="w-[340px] flex-shrink-0 border-r border-[#1E1E2A] flex flex-col p-4 overflow-y-auto"
      >
        {/* Month nav */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="p-2 rounded-lg hover:bg-[#16161F] text-[#6B6880] hover:text-[#E8E6F0] transition-colors"
            aria-label="上个月"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <h2 className="text-lg font-semibold text-[#E8E6F0] select-none">
            {format(currentMonth, "yyyy 年 M 月", { locale: zhCN })}
          </h2>
          <button
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="p-2 rounded-lg hover:bg-[#16161F] text-[#6B6880] hover:text-[#E8E6F0] transition-colors"
            aria-label="下个月"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>

        {/* Day-of-week header */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {weekDays.map((d) => (
            <div key={d} className="text-center text-xs font-medium text-[#6B6880] py-2">
              {d}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const dayKey = format(day, "yyyy-MM-dd");
            const isCurrentMonth = isSameMonth(day, currentMonth);
            const isToday = dayKey === today;
            const isSelected = dayKey === selectedDate;
            const hasNote = noteDates.has(dayKey);

            return (
              <button
                key={dayKey}
                onClick={() => setSelectedDate(dayKey)}
                className={`relative flex flex-col items-center py-1.5 rounded-lg text-sm transition-all min-h-[44px] hover:bg-[#16161F] ${
                  !isCurrentMonth ? "opacity-25 pointer-events-none" : ""
                }`}
                aria-label={dayKey}
              >
                {/* White square behind gold circle for selected today */}
                {isSelected && isToday && (
                  <span className="absolute inset-1 rounded-[8px] bg-white/90" />
                )}

                {/* White rounded square for selected non-today */}
                {isSelected && !isToday && (
                  <span className="absolute inset-1 rounded-[8px] bg-white/90" />
                )}

                {/* Date number */}
                <span
                  className={`relative w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                    isToday
                      ? "bg-[#C5A059] text-[#08080D]"
                      : isSelected
                      ? "text-[#08080D]"
                      : "text-[#E8E6F0]"
                  }`}
                >
                  {format(day, "d")}
                </span>

                {/* Note dot */}
                {hasNote && !isSelected && (
                  <span
                    className={`absolute bottom-0.5 w-1.5 h-1.5 rounded-full ${
                      isToday && !isSelected ? "bg-[#08080D]" : "bg-[#C5A059]"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Keyboard hints */}
        <div className="mt-auto pt-4 border-t border-[#1E1E2A] flex flex-col gap-2 text-xs text-[#6B6880]">
          <span className="flex items-center gap-1">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
            {" "}键盘切换月份
          </span>
          <span>滚轮切换日期</span>
        </div>
      </div>

      {/* ── Right: Editor ── */}
      <div className="flex-1 flex flex-col overflow-y-auto p-4 md:p-6">
        {!selectedDate ? (
          <div className="flex flex-col items-center justify-center flex-1 text-center">
            <ProjectIcon name="book" color="#6B6880" size={48} />
            <p className="text-[#6B6880] mt-4">在左侧日历中选择日期</p>
          </div>
        ) : noteLoading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-[#111118] rounded w-48" />
            <div className="h-64 bg-[#111118] rounded-xl" />
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
              <h1 className="text-xl font-bold text-[#E8E6F0] flex items-center gap-2">
                <ProjectIcon name="book" color="#C5A059" size={22} />
                {displayDate}
              </h1>

              <div className="flex items-center gap-2">
                {saved && (
                  <span className="text-sm text-[#8B9E8B] flex items-center gap-1">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    已保存
                  </span>
                )}
                <Button variant="secondary" size="sm" onClick={handleExport}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  导出
                </Button>
                <Button onClick={handleSave} loading={saving}>
                  保存
                </Button>
              </div>
            </div>

            {/* Mood selector */}
            <Card hover={false} className="mb-4">
              <h2 className="text-sm font-medium text-[#E8E6F0] mb-3 flex items-center gap-2">
                <ProjectIcon name="heart" color="#C5A059" size={16} />
                今日心情
              </h2>
              <div className="flex gap-2">
                {moodOptions.map((m) => {
                  const isActive = mood === m.value;
                  return (
                    <button
                      key={m.value}
                      onClick={() => setMood(mood === m.value ? null : m.value)}
                      className={`flex flex-col items-center p-2 rounded-lg min-w-[56px] transition-all ${
                        isActive
                          ? "bg-[#C5A059]/10 ring-1 ring-[#C5A059]/50"
                          : "hover:bg-[#16161F] text-[#6B6880] hover:text-[#E8E6F0]"
                      }`}
                      aria-label={m.label}
                      aria-pressed={isActive}
                    >
                      <span style={{ color: isActive ? "#C5A059" : "currentColor", transition: "color 0.2s" }}>
                        {m.icon}
                      </span>
                      <span className={`text-xs mt-1 ${isActive ? "text-[#C5A059]" : "text-[#6B6880]"}`}>
                        {m.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* Markdown editor */}
            <Card hover={false} className="flex-1">
              <h2 className="text-sm font-medium text-[#E8E6F0] mb-3 flex items-center gap-2">
                <ProjectIcon name="code" color="#C5A059" size={16} />
                复盘笔记
              </h2>
              <div data-color-mode="dark">
                <MDEditor
                  value={content}
                  onChange={(val) => setContent(val || "")}
                  height={400}
                  preview="live"
                  visibleDragbar={false}
                />
              </div>
              <div className="flex items-center justify-between mt-2">
                <p className="text-xs text-[#6B6880]">
                  支持 Markdown 格式 | Ctrl+S 保存
                </p>
                <span className="text-xs text-[#6B6880] tabular-nums">
                  {content.length} 字
                </span>
              </div>
            </Card>
          </>
        )}
      </div>
    </motion.div>
  );
}
