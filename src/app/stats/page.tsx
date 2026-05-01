"use client";
import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { timeRecordRepo } from "@/lib/data-layer";
import { useProjectStore } from "@/stores/project-store";
import { useRefreshStore } from "@/stores/refresh-store";
import { formatDuration, formatSecondsToHours } from "@/lib/timer-utils";
import { calculateDistribution, calculateTrend } from "@/lib/stats-utils";
import { getDateRange, formatDate } from "@/lib/date-utils";
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import type { DistributionItem, TrendDataPoint, TimeRecordRow } from "@/types";

type ViewMode = "day" | "week" | "month" | "year";

function Heatmap({ records }: { records: TimeRecordRow[] }) {
  const today = new Date();
  const yearStart = new Date(today.getFullYear(), 0, 1);
  const daysSinceStart = Math.floor((today.getTime() - yearStart.getTime()) / 86400000) + 1;
  const dayOfWeek = yearStart.getDay() || 7;

  const dayMap = useMemo(() => {
    const map = new Map<string, number>();
    records.forEach(r => {
      const key = r.startTime.slice(0, 10);
      map.set(key, (map.get(key) || 0) + r.duration);
    });
    return map;
  }, [records]);

  const maxVal = Math.max(1, ...Array.from(dayMap.values()));
  const weeks = Math.ceil((daysSinceStart + dayOfWeek - 1) / 7);
  const cellSize = 11;
  const gap = 2;

  const getColor = (seconds: number) => {
    if (seconds === 0) return "fill-slate-100 dark:fill-slate-800";
    const ratio = seconds / maxVal;
    if (ratio <= 0.25) return "fill-indigo-300 dark:fill-indigo-800";
    if (ratio <= 0.5) return "fill-indigo-400 dark:fill-indigo-700";
    if (ratio <= 0.75) return "fill-indigo-500 dark:fill-indigo-500";
    return "fill-indigo-600 dark:fill-indigo-300";
  };

  return (
    <div className="overflow-x-auto">
      <svg width={weeks * (cellSize + gap) + 30} height={7 * (cellSize + gap) + 20}>
        {Array.from({ length: weeks }).map((_, w) =>
          Array.from({ length: 7 }).map((_, d) => {
            const dayOffset = w * 7 + d - dayOfWeek + 1;
            if (dayOffset < 0 || dayOffset >= daysSinceStart) return null;
            const date = new Date(yearStart);
            date.setDate(date.getDate() + dayOffset);
            const key = formatDate(date);
            const val = dayMap.get(key) || 0;
            return (
              <rect key={`${w}-${d}`} x={w * (cellSize + gap) + 28} y={d * (cellSize + gap) + 10}
                width={cellSize} height={cellSize} rx={2} className={getColor(val)}>
                <title>{key}: {formatDuration(val)}</title>
              </rect>
            );
          })
        )}
      </svg>
    </div>
  );
}

function RankingList({ items }: { items: DistributionItem[] }) {
  const max = Math.max(1, ...items.map(i => i.duration));
  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={item.projectId} className="flex items-center gap-3">
          <span className="text-xs text-slate-400 w-4">{i + 1}</span>
          <span className="text-xs text-slate-700 dark:text-slate-300 w-24 truncate">{item.projectName}</span>
          <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
            <motion.div className="h-full rounded-full" style={{ backgroundColor: item.projectColor, width: `${(item.duration / max) * 100}%` }}
              initial={{ width: 0 }} animate={{ width: `${(item.duration / max) * 100}%` }} transition={{ duration: 0.8 }} />
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 w-16 text-right tabular-nums">{formatSecondsToHours(item.duration)}h</span>
        </div>
      ))}
    </div>
  );
}

export default function StatsPage() {
  const { projects, loadProjects } = useProjectStore();
  const [records, setRecords] = useState<TimeRecordRow[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>("week");
  const [loading, setLoading] = useState(true);
  const lastRecordTimestamp = useRefreshStore(s => s.lastRecordTimestamp);

  useEffect(() => { loadProjects(); }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const recs = await timeRecordRepo.getAll();
      setRecords(recs);
      setLoading(false);
    })();
  }, [projects, lastRecordTimestamp]);

  const range = useMemo(() => getDateRange(viewMode), [viewMode]);
  const filteredRecords = useMemo(() =>
    records.filter(r => r.startTime >= range.start.toISOString() && r.startTime <= range.end.toISOString()),
    [records, range]
  );

  const projectMap = useMemo(() =>
    new Map(projects.map(p => [p.id, { name: p.name, color: p.color }])),
    [projects]
  );

  const distribution = useMemo(() => calculateDistribution(filteredRecords, projectMap), [filteredRecords, projectMap]);
  const activeProjectIds = useMemo(() => projects.filter(p => !p.deletedAt).map(p => p.id), [projects]);
  const trend = useMemo(() => calculateTrend(filteredRecords, activeProjectIds, range.start, range.end), [filteredRecords, activeProjectIds, range]);

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">📈 统计</h1>
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map(i => <div key={i} className="h-48 bg-slate-100 dark:bg-slate-800 rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="p-4 md:p-6">
        <EmptyState icon="📊" title="还没有统计数据" description="积累一些专注数据后，这里会展示统计图表" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
      className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">📈 统计</h1>
        <Tabs defaultValue={viewMode}>
          <TabsList>
            {(["day", "week", "month", "year"] as ViewMode[]).map(m => (
              <TabsTrigger key={m} value={m} onClick={() => setViewMode(m)}>
                {{ day: "日", week: "周", month: "月", year: "年" }[m]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={viewMode} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <h2 className="text-lg font-semibold mb-4 text-slate-900 dark:text-slate-100">时间分布</h2>
            {distribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={distribution} dataKey="duration" nameKey="projectName" cx="50%" cy="50%" innerRadius={60} outerRadius={100}>
                    {distribution.map(d => <Cell key={d.projectId} fill={d.projectColor} />)}
                  </Pie>
                  <RechartsTooltip formatter={(v) => formatDuration(Number(v))} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-slate-400 text-sm text-center py-8">暂无数据</p>
            )}
          </Card>

          <Card>
            <h2 className="text-lg font-semibold mb-4 text-slate-900 dark:text-slate-100">项目排行</h2>
            {distribution.length > 0 ? <RankingList items={distribution} /> : (
              <p className="text-slate-400 text-sm text-center py-8">暂无数据</p>
            )}
          </Card>
        </motion.div>
      </AnimatePresence>

      <Card>
        <h2 className="text-lg font-semibold mb-4 text-slate-900 dark:text-slate-100">每日趋势</h2>
        {trend.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={v => v.slice(5)} className="text-slate-400" />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${Math.round(Number(v) / 3600)}h`} className="text-slate-400" />
              <RechartsTooltip formatter={(v) => formatDuration(Number(v))} labelFormatter={l => String(l)} />
              {activeProjectIds.map((pid, i) => {
                const p = projects.find(pr => pr.id === pid);
                if (!p) return null;
                return <Bar key={pid} dataKey={pid} stackId="stack" fill={p.color} name={p.name} />;
              })}
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-slate-400 text-sm text-center py-8">暂无数据</p>
        )}
      </Card>

      <Card>
        <h2 className="text-lg font-semibold mb-4 text-slate-900 dark:text-slate-100">年度热力图</h2>
        <Heatmap records={records} />
      </Card>
    </motion.div>
  );
}
