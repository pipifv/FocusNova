"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { EmptyState } from "@/components/ui/EmptyState";
import { noteRepo } from "@/lib/data-layer";
import { useRouter } from "next/navigation";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";
import { zhCN } from "date-fns/locale";

export default function NotesPage() {
  const router = useRouter();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [noteDates, setNoteDates] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const notes = await noteRepo.getAllDates();
      setNoteDates(new Set(notes.map(n => n.date)));
      setLoading(false);
    })();
  }, []);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  const weekDays = ["一", "二", "三", "四", "五", "六", "日"];
  const today = format(new Date(), "yyyy-MM-dd");

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
      className="p-4 md:p-6 space-y-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">📝 笔记</h1>

      {loading ? (
        <div className="animate-pulse h-96 bg-slate-100 dark:bg-slate-800 rounded-xl" />
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 md:p-6">
          <div className="flex items-center justify-between mb-6">
            <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400">
              ◀
            </button>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {format(currentMonth, "yyyy 年 M 月", { locale: zhCN })}
            </h2>
            <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400">
              ▶
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {weekDays.map(d => (
              <div key={d} className="text-center text-xs font-medium text-slate-400 py-2">{d}</div>
            ))}
            {days.map(day => {
              const dayKey = format(day, "yyyy-MM-dd");
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isToday = dayKey === today;
              const hasNote = noteDates.has(dayKey);

              return (
                <button key={dayKey} onClick={() => router.push(`/note?date=${dayKey}`)}
                  className={`relative flex flex-col items-center py-2 rounded-lg text-sm transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[44px] ${
                    !isCurrentMonth ? "opacity-30" : ""}`}>
                  <span className={`${isToday ? "bg-indigo-600 text-white w-7 h-7 rounded-full flex items-center justify-center font-medium" : "text-slate-700 dark:text-slate-300"}`}>
                    {format(day, "d")}
                  </span>
                  {hasNote && (
                    <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {!loading && noteDates.size === 0 && (
        <EmptyState icon="📝" title="还没有笔记" description="点击日历中的日期，记录你的复盘思考" />
      )}
    </motion.div>
  );
}
