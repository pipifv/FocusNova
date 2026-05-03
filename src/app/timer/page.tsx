"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProjectIcon } from "@/components/ui/ProjectIcon";
import { timeRecordRepo } from "@/lib/data-layer";
import { useProjectStore } from "@/stores/project-store";
import { useRefreshStore } from "@/stores/refresh-store";
import { formatDuration } from "@/lib/timer-utils";
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";
import { useRouter } from "next/navigation";
import type { StatsCard, DistributionItem } from "@/types";

/* ── SVG icon paths ─────────────────────────────────── */

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#C5A059]">
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}

function CalendarWeekIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#C5A059]">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <path d="M8 14h2v2H8z" />
      <path d="M14 14h2v2h-2z" />
      <path d="M8 18h2v2H8z" />
      <path d="M14 18h2v2h-2z" />
      <path d="M11 14h2v2h-2z" />
    </svg>
  );
}

function CalendarMonthIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#C5A059]">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function FlameIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#C5A059]">
      <path d="M12 21c4-4 6-7 6-11a6 6 0 0 0-12 0c0 4 2 7 6 11z" />
      <path d="M12 21V11" />
    </svg>
  );
}

function TrophyIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#C5A059]">
      <path d="M6 9H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2" />
      <path d="M18 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2" />
      <path d="M6 3h12v6a6 6 0 0 1-12 0V3z" />
      <path d="M12 15v6" />
      <path d="M8 21h8" />
    </svg>
  );
}

function PieChartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#C5A059]">
      <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
      <path d="M22 12A10 10 0 0 0 12 2v10z" />
    </svg>
  );
}

function LightningIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#C5A059]">
      <path d="M13 2L4 12h6l-2 10 9-10h-6l2-10z" />
    </svg>
  );
}

/* ── Custom Tooltip for Pie Chart ───────────────────── */

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: DistributionItem }> }) {
  if (!active || !payload || payload.length === 0) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-xl bg-[#1A1A25] border border-[#2A2A3A] px-4 py-3 shadow-[0_0_20px_rgba(197,160,89,0.08)]">
      <div className="flex items-center gap-2">
        <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: d.projectColor }} />
        <span className="text-sm font-medium text-[#E8E6F0]">{d.projectName}</span>
      </div>
      <p className="text-xs text-[#6B6880] mt-1">{formatDuration(d.duration)}</p>
    </div>
  );
}

/* ── StatCard ────────────────────────────────────────── */

function StatCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <Card className="flex items-center gap-4 p-6">
      {icon}
      <div>
        <p className="text-xs text-[#6B6880]">{label}</p>
        <p className="text-xl font-bold text-[#E8E6F0] font-timer tabular-nums">{value}</p>
      </div>
    </Card>
  );
}

/* ── Skeleton ────────────────────────────────────────── */

function SkeletonCard() {
  return (
    <div className="rounded-xl border border-[#1E1E2A] p-6 bg-[#111118] animate-pulse">
      <div className="space-y-3">
        <div className="h-3 w-10 bg-[#1E1E2A] rounded" />
        <div className="h-6 w-20 bg-[#1E1E2A] rounded" />
      </div>
    </div>
  );
}

function SkeletonChart() {
  return (
    <div className="rounded-xl border border-[#1E1E2A] p-6 bg-[#111118] animate-pulse">
      <div className="h-3 w-24 bg-[#1E1E2A] rounded mb-6" />
      <div className="mx-auto h-[200px] w-[200px] rounded-full bg-[#1E1E2A]" />
    </div>
  );
}

function SkeletonQuickEntry() {
  return (
    <div className="rounded-xl border border-[#1E1E2A] p-6 bg-[#111118] animate-pulse">
      <div className="h-3 w-16 bg-[#1E1E2A] rounded mb-4" />
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-10 bg-[#1E1E2A] rounded-lg" />
        ))}
      </div>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────── */

export default function DashboardPage() {
  const router = useRouter();
  const { projects, loadProjects } = useProjectStore();
  const [stats, setStats] = useState<StatsCard | null>(null);
  const [distribution, setDistribution] = useState<DistributionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const lastRecordTimestamp = useRefreshStore((s) => s.lastRecordTimestamp);

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const s = await timeRecordRepo.getStats();
      setStats(s);
      const records = await timeRecordRepo.getAll();
      const projectMap = new Map(projects.map((p) => [p.id, { name: p.name, color: p.color }]));
      const today = new Date().toISOString().slice(0, 10);
      const todayRecords = records.filter((r) => r.startTime.startsWith(today));
      setDistribution(
        (await import("@/lib/stats-utils")).calculateDistribution(todayRecords, projectMap),
      );
      setLoading(false);
    })();
  }, [projects, lastRecordTimestamp]);

  const activeProjects = projects.filter((p) => !p.deletedAt && !p.isArchived);

  /* loading state */
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-full gap-8 p-4 md:p-6">
        <div className="w-full max-w-6xl space-y-6">
          <div className="space-y-3">
            <h1 className="text-2xl font-bold header-gradient">
              <span className="inline-flex items-center gap-2" style={{ WebkitTextFillColor: "transparent" }}>
                <PieChartIcon />
                概览
              </span>
            </h1>
            <div className="header-divider" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            {Array.from({ length: 5 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <SkeletonChart />
            <SkeletonQuickEntry />
          </div>
        </div>
      </div>
    );
  }

  /* empty state */
  if (!stats || (stats.today === 0 && stats.week === 0)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-full p-4 md:p-6">
        <EmptyState
          icon="chart"
          title="还没有数据"
          description="创建项目并开始计时后，这里会展示你的专注统计"
          action={{
            label: "去创建项目",
            onClick: () => router.push("/projects"),
          }}
        />
      </div>
    );
  }

  /* main content */
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col items-center justify-center min-h-full gap-8 p-4 md:p-6"
    >
      <div className="w-full max-w-6xl space-y-8">
        {/* header */}
        <div className="space-y-3">
          <h1 className="text-2xl font-bold header-gradient">
            <span className="inline-flex items-center gap-2" style={{ WebkitTextFillColor: "transparent" }}>
              <PieChartIcon />
              概览
            </span>
          </h1>
          <div className="header-divider" />
        </div>

        {/* stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <StatCard icon={<SunIcon />} label="今日" value={formatDuration(stats.today)} />
          <StatCard icon={<CalendarWeekIcon />} label="本周" value={formatDuration(stats.week)} />
          <StatCard icon={<CalendarMonthIcon />} label="本月" value={formatDuration(stats.month)} />
          <StatCard icon={<FlameIcon />} label="连续天数" value={`${stats.streak} 天`} />
          <StatCard icon={<TrophyIcon />} label="最长单次" value={formatDuration(stats.longestSession)} />
        </div>

        {/* pie chart + quick entry */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* pie chart */}
          <Card>
            <h2 className="text-lg font-semibold mb-4 text-[#E8E6F0]">今日项目分布</h2>
            {distribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <defs>
                    <filter id="pieShadow" x="-20%" y="-20%" width="140%" height="140%">
                      <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#000" floodOpacity="0.35" />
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
                    filter="url(#pieShadow)"
                  >
                    {distribution.map((d) => (
                      <Cell key={d.projectId} fill={d.projectColor} />
                    ))}
                  </Pie>
                  <RechartsTooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-[#6B6880] text-sm text-center py-8">今日暂无记录</p>
            )}
          </Card>

          {/* quick entry */}
          <Card>
            <h2 className="text-lg font-semibold mb-4 text-[#E8E6F0]">
              <span className="inline-flex items-center gap-2">
                <LightningIcon />
                快捷入口
              </span>
            </h2>
            {activeProjects.length > 0 ? (
              <div className="space-y-2">
                {activeProjects.slice(0, 5).map((p) => (
                  <Button
                    key={p.id}
                    variant="ghost"
                    size="md"
                    className="w-full !justify-start !px-3 !py-2.5 h-auto"
                    onClick={() => router.push(`/?projectId=${p.id}`)}
                  >
                    <ProjectIcon name={p.icon} color={p.color} size={20} />
                    <span className="text-sm font-medium text-[#E8E6F0] flex-1 text-left">{p.name}</span>
                    <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
                  </Button>
                ))}
              </div>
            ) : (
              <p className="text-[#6B6880] text-sm text-center py-8">暂无活跃项目</p>
            )}
          </Card>
        </div>
      </div>
    </motion.div>
  );
}
