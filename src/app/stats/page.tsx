"use client";
import { useEffect, useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { ProjectIcon } from "@/components/ui/ProjectIcon";
import { timeRecordRepo } from "@/lib/data-layer";
import { useProjectStore } from "@/stores/project-store";
import { useRefreshStore } from "@/stores/refresh-store";
import { formatDuration, formatSecondsToHours } from "@/lib/timer-utils";
import { calculateDistribution, calculateTrend } from "@/lib/stats-utils";
import { getDateRange, formatDate } from "@/lib/date-utils";
import {
  PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";
import type { DistributionItem, TimeRecordRow, ProjectRow } from "@/types";

type ViewMode = "day" | "week" | "month" | "year";

/* ------------------------------------------------------------------ */
/*  Heatmap                                                            */
/* ------------------------------------------------------------------ */
function Heatmap({ records }: { records: TimeRecordRow[] }) {
  const today = new Date();
  const yearStart = new Date(today.getFullYear(), 0, 1);
  const daysSinceStart =
    Math.floor((today.getTime() - yearStart.getTime()) / 86400000) + 1;
  const dayOfWeek = yearStart.getDay() || 7;

  const dayMap = useMemo(() => {
    const map = new Map<string, number>();
    records.forEach((r) => {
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
    if (seconds === 0) return "#1E1E2A";
    const ratio = seconds / maxVal;
    // Interpolate from #1E1E2A (no data) to #C5A059 (most)
    const r = Math.round(30 + ratio * (197 - 30));
    const g = Math.round(30 + ratio * (160 - 30));
    const b = Math.round(42 + ratio * (89 - 42));
    return `rgb(${r},${g},${b})`;
  };

  return (
    <div className="overflow-x-auto">
      <svg
        width={weeks * (cellSize + gap) + 30}
        height={7 * (cellSize + gap) + 20}
      >
        {Array.from({ length: weeks }).map((_, w) =>
          Array.from({ length: 7 }).map((_, d) => {
            const dayOffset = w * 7 + d - dayOfWeek + 1;
            if (dayOffset < 0 || dayOffset >= daysSinceStart) return null;
            const date = new Date(yearStart);
            date.setDate(date.getDate() + dayOffset);
            const key = formatDate(date);
            const val = dayMap.get(key) || 0;
            return (
              <rect
                key={`${w}-${d}`}
                x={w * (cellSize + gap) + 28}
                y={d * (cellSize + gap) + 10}
                width={cellSize}
                height={cellSize}
                rx={2}
                fill={getColor(val)}
                className="cursor-pointer transition-opacity hover:opacity-80"
              >
                <title>
                  {key}: {formatDuration(val)}
                </title>
              </rect>
            );
          })
        )}
      </svg>
      {/* Legend */}
      <div className="flex items-center gap-2 mt-2 justify-end text-xs text-[#6B6880]">
        <span>Less</span>
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const r = Math.round(30 + ratio * (197 - 30));
          const g = Math.round(30 + ratio * (160 - 30));
          const b = Math.round(42 + ratio * (89 - 42));
          return (
            <span
              key={ratio}
              className="w-3 h-3 rounded-sm inline-block"
              style={{ backgroundColor: `rgb(${r},${g},${b})` }}
            />
          );
        })}
        <span>More</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Ranking List                                                       */
/* ------------------------------------------------------------------ */
const MEDAL_COLORS = ["#C5A059", "#A0978C", "#A0877B"];

function RankingList({ items }: { items: DistributionItem[] }) {
  const max = Math.max(1, ...items.map((i) => i.duration));

  if (items.length === 0) {
    return (
      <p className="text-[#6B6880] text-sm text-center py-8">暂无数据</p>
    );
  }

  return (
    <div className="space-y-2.5">
      {items.map((item, i) => {
        const pct = (item.duration / max) * 100;
        const isTop3 = i < 3;
        return (
          <div key={item.projectId} className="flex items-center gap-3">
            {/* Rank indicator */}
            <span
              className="text-xs w-5 text-center font-medium tabular-nums"
              style={{ color: isTop3 ? MEDAL_COLORS[i] : "#6B6880" }}
            >
              {i + 1}
            </span>

            {/* Name */}
            <span className="text-xs text-[#E8E6F0] w-24 truncate">
              {item.projectName}
            </span>

            {/* Bar */}
            <div className="flex-1 bg-[#1E1E2A] rounded-full h-3 overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: isTop3
                    ? `linear-gradient(90deg, ${MEDAL_COLORS[i]}AA, ${MEDAL_COLORS[i]})`
                    : `linear-gradient(90deg, ${item.projectColor}88, ${item.projectColor})`,
                  width: "0%",
                }}
                initial={{ width: "0%" }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              />
            </div>

            {/* Duration */}
            <span className="text-xs text-[#6B6880] w-16 text-right tabular-nums">
              {formatSecondsToHours(item.duration)}h
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Page                                                          */
/* ------------------------------------------------------------------ */
export default function StatsPage() {
  const { projects, loadProjects } = useProjectStore();
  const [records, setRecords] = useState<TimeRecordRow[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>("week");
  const [loading, setLoading] = useState(true);
  const lastRecordTimestamp = useRefreshStore((s) => s.lastRecordTimestamp);

  // Parent/child hierarchy state
  const [expandedParentId, setExpandedParentId] = useState<string | null>(null);

  // Pie hover state
  const [activePieIndex, setActivePieIndex] = useState<number | null>(null);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const recs = await timeRecordRepo.getAll();
      setRecords(recs);
      setLoading(false);
    })();
  }, [projects, lastRecordTimestamp]);

  /* ---- Date range & filtering ---- */
  const range = useMemo(() => getDateRange(viewMode), [viewMode]);
  const filteredRecords = useMemo(
    () =>
      records.filter(
        (r) =>
          r.startTime >= range.start.toISOString() &&
          r.startTime <= range.end.toISOString()
      ),
    [records, range]
  );

  /* ---- Project map ---- */
  const projectMap = useMemo(
    () =>
      new Map(
        projects.map((p) => [
          p.id,
          { name: p.name, color: p.color, icon: p.icon, parentId: p.parentId },
        ])
      ),
    [projects]
  );

  /* ---- Parent / child hierarchy ---- */
  const parentProjects = useMemo(
    () =>
      projects.filter(
        (p) => !p.deletedAt && !p.isArchived && (!p.parentId || p.parentId === null)
      ),
    [projects]
  );

  const childProjectsMap = useMemo(() => {
    const map = new Map<string, ProjectRow[]>();
    projects
      .filter((p) => !p.deletedAt && !p.isArchived && p.parentId)
      .forEach((p) => {
        const children = map.get(p.parentId!) || [];
        children.push(p);
        map.set(p.parentId!, children);
      });
    return map;
  }, [projects]);

  const getVisibleProjectIds = useCallback((): string[] => {
    if (expandedParentId) {
      const parent = parentProjects.find((p) => p.id === expandedParentId);
      const children = childProjectsMap.get(expandedParentId) || [];
      if (parent) return [parent.id, ...children.map((c) => c.id)];
      return [expandedParentId];
    }
    return parentProjects.map((p) => p.id);
  }, [expandedParentId, parentProjects, childProjectsMap]);

  /* ---- Distribution (filtered to visible projects) ---- */
  const visibleIds = useMemo(() => getVisibleProjectIds(), [getVisibleProjectIds]);

  const fullProjectMap = useMemo(
    () =>
      new Map(
        projects.map((p) => [
          p.id,
          { name: p.name, color: p.color },
        ])
      ),
    [projects]
  );

  const distributionAll = useMemo(
    () => calculateDistribution(filteredRecords, fullProjectMap),
    [filteredRecords, fullProjectMap]
  );

  const distribution = useMemo(
    () => distributionAll.filter((d) => visibleIds.includes(d.projectId)),
    [distributionAll, visibleIds]
  );

  const totalDuration = useMemo(
    () => distribution.reduce((s, d) => s + d.duration, 0),
    [distribution]
  );

  /* ---- Trend ---- */
  const trend = useMemo(
    () =>
      calculateTrend(
        filteredRecords,
        visibleIds,
        range.start,
        range.end
      ),
    [filteredRecords, visibleIds, range]
  );

  /* ---- Morandi-like colors for bar chart gradients ---- */
  const morandiColors = useMemo(
    () => [
      "#A0978C", // warm grey
      "#9A8C7A", // taupe
      "#8B9E8B", // sage
      "#B0A4A4", // mauve grey
      "#A0877B", // dusty rose
      "#7F8C8D", // slate
      "#8E9AAF", // periwinkle grey
      "#B5AFA2", // greige
      "#9E9E8E", // olive grey
      "#A8998B", // taupe brown
    ],
    []
  );

  /* ---------------------------------------------------------------- */
  /*  Loading state                                                     */
  /* ---------------------------------------------------------------- */
  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-[#E8E6F0] flex items-center gap-2">
          <ProjectIcon name="target" color="#C5A059" size={24} />
          统计
        </h1>
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 bg-[#111118] rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------- */
  /*  Empty state                                                       */
  /* ---------------------------------------------------------------- */
  if (records.length === 0) {
    return (
      <div className="p-4 md:p-6">
        <EmptyState
          icon="chart"
          title="还没有统计数据"
          description="积累一些专注数据后，这里会展示统计图表"
        />
      </div>
    );
  }

  /* ---------------------------------------------------------------- */
  /*  Render                                                            */
  /* ---------------------------------------------------------------- */
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto"
    >
      {/* ---- Header ---- */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-[#E8E6F0] flex items-center gap-2">
          <ProjectIcon name="target" color="#C5A059" size={24} />
          统计
        </h1>
        <Tabs defaultValue={viewMode}>
          <TabsList>
            {(["day", "week", "month", "year"] as ViewMode[]).map((m) => (
              <TabsTrigger
                key={m}
                value={m}
                onClick={() => {
                  setViewMode(m);
                  setExpandedParentId(null);
                }}
              >
                {{ day: "日", week: "周", month: "月", year: "年" }[m]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* ---- Summary cards ---- */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "总时长", value: formatSecondsToHours(totalDuration) + "h", icon: "clock" as const, color: "#C5A059" },
          { label: "项目数", value: String(distribution.length), icon: "circle" as const, color: "#8B9E8B" },
          { label: "记录数", value: String(filteredRecords.length), icon: "lightning" as const, color: "#8E9AAF" },
          { label: "日均", value: (() => {
            const days = Math.max(1, Math.ceil((range.end.getTime() - range.start.getTime()) / 86400000));
            return formatSecondsToHours(totalDuration / days) + "h";
          })(), icon: "flame" as const, color: "#A0877B" },
        ].map((stat, i) => (
          <Card key={i} hover={false} className="text-center">
            <ProjectIcon name={stat.icon} color={stat.color} size={20} />
            <p className="text-2xl font-bold text-[#E8E6F0] mt-2 tabular-nums">
              {stat.value}
            </p>
            <p className="text-xs text-[#6B6880] mt-0.5">{stat.label}</p>
          </Card>
        ))}
      </div>

      {/* ---- Distribution + Ranking ---- */}
      <AnimatePresence mode="wait">
        <motion.div
          key={viewMode + (expandedParentId || "root")}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {/* Pie Chart */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[#E8E6F0]">时间分布</h2>
              {expandedParentId && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setExpandedParentId(null)}
                >
                  <ProjectIcon name="compass" color="#6B6880" size={14} />
                  返回总览
                </Button>
              )}
            </div>
            {distribution.length > 0 ? (
              <div className="relative">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <defs>
                      <filter id="pieGlow">
                        <feDropShadow
                          dx="0"
                          dy="4"
                          stdDeviation="6"
                          floodColor="#000000"
                          floodOpacity="0.3"
                        />
                      </filter>
                    </defs>
                    <Pie
                      data={distribution}
                      dataKey="duration"
                      nameKey="projectName"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      stroke="#08080D"
                      strokeWidth={2}
                      style={{ filter: "url(#pieGlow)" }}
                      onMouseEnter={(_: unknown, index: number) => setActivePieIndex(index)}
                      onMouseLeave={() => setActivePieIndex(null)}
                    >
                      {distribution.map((d) => (
                        <Cell key={d.projectId} fill={d.projectColor} />
                      ))}
                    </Pie>
                    <RechartsTooltip
                      formatter={(v) => formatDuration(Number(v))}
                      contentStyle={{
                        backgroundColor: "#111118",
                        border: "1px solid #1E1E2A",
                        borderRadius: "8px",
                        color: "#E8E6F0",
                        fontSize: "13px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center label */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-bold text-[#E8E6F0] tabular-nums">
                    {formatSecondsToHours(totalDuration)}h
                  </span>
                  <span className="text-xs text-[#6B6880]">总计</span>
                </div>
              </div>
            ) : (
              <p className="text-[#6B6880] text-sm text-center py-8">
                暂无数据
              </p>
            )}
          </Card>

          {/* Ranking */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[#E8E6F0]">项目排行</h2>
            </div>
            <RankingList items={distribution} />

            {/* Parent project buttons to expand */}
            {!expandedParentId && (
              <div className="mt-4 pt-4 border-t border-[#1E1E2A]">
                <p className="text-xs text-[#6B6880] mb-2">
                  点击父项目查看子项目详情
                </p>
                <div className="flex flex-wrap gap-2">
                  {parentProjects
                    .filter((p) => childProjectsMap.has(p.id))
                    .map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setExpandedParentId(p.id)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs border border-[#1E1E2A] hover:border-[#C5A059]/40 text-[#6B6880] hover:text-[#E8E6F0] transition-colors bg-[#16161F]"
                      >
                        <ProjectIcon
                          name={(p as ProjectRow).icon || "circle"}
                          color={p.color}
                          size={14}
                        />
                        {p.name}
                        <span className="text-[#6B6880]">
                          +{(childProjectsMap.get(p.id) || []).length}
                        </span>
                      </button>
                    ))}
                </div>
              </div>
            )}
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* ---- Trend Bar Chart ---- */}
      <Card>
        <h2 className="text-lg font-semibold mb-4 text-[#E8E6F0]">每日趋势</h2>
        {trend.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={trend}>
              <defs>
                {visibleIds.map((pid, i) => {
                  const p = projects.find((pr) => pr.id === pid);
                  const color = p?.color || morandiColors[i % morandiColors.length];
                  const shadeColor = color + "CC";
                  return (
                    <linearGradient
                      key={pid}
                      id={`barGrad-${pid}`}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor={shadeColor} />
                      <stop offset="100%" stopColor={color} stopOpacity={0.5} />
                    </linearGradient>
                  );
                })}
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#1E1E2A"
                vertical={false}
              />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: "#6B6880" }}
                tickLine={false}
                axisLine={{ stroke: "#1E1E2A" }}
                tickFormatter={(v: string) => v.slice(5)}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#6B6880" }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) => `${Math.round(v / 3600)}h`}
              />
              <RechartsTooltip
                formatter={(v) => formatDuration(Number(v))}
                labelFormatter={(l) => String(l)}
                contentStyle={{
                  backgroundColor: "#111118",
                  border: "1px solid #1E1E2A",
                  borderRadius: "8px",
                  color: "#E8E6F0",
                  fontSize: "13px",
                }}
              />
              {visibleIds.map((pid, i) => {
                const p = projects.find((pr) => pr.id === pid);
                if (!p) return null;
                return (
                  <Bar
                    key={pid}
                    dataKey={pid}
                    stackId="stack"
                    fill={`url(#barGrad-${pid})`}
                    name={p.name}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                  >
                    {/* Show value label on hover via LabelList (always visible but small) */}
                  </Bar>
                );
              })}
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-[#6B6880] text-sm text-center py-8">暂无数据</p>
        )}
      </Card>

      {/* ---- Heatmap ---- */}
      <Card>
        <h2 className="text-lg font-semibold mb-4 text-[#E8E6F0]">年度热力图</h2>
        <Heatmap records={records} />
      </Card>
    </motion.div>
  );
}

