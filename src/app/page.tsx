"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { timeRecordRepo } from "@/lib/data-layer";
import { useProjectStore } from "@/stores/project-store";
import { useRefreshStore } from "@/stores/refresh-store";
import { formatDuration } from "@/lib/timer-utils";
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";
import { useRouter } from "next/navigation";
import type { StatsCard, DistributionItem } from "@/types";

function StatCard({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <Card className="flex items-center gap-4">
      <span className="text-2xl">{icon}</span>
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-xl font-bold text-slate-900 dark:text-slate-100 font-timer tabular-nums">{value}</p>
      </div>
    </Card>
  );
}

function SkeletonCard() {
  return <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 md:p-6 bg-white dark:bg-slate-900 animate-pulse"><div className="h-16 bg-slate-100 dark:bg-slate-800 rounded" /></div>;
}

export default function DashboardPage() {
  const router = useRouter();
  const { projects, loadProjects } = useProjectStore();
  const [stats, setStats] = useState<StatsCard | null>(null);
  const [distribution, setDistribution] = useState<DistributionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const lastRecordTimestamp = useRefreshStore(s => s.lastRecordTimestamp);

  useEffect(() => { loadProjects(); }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const s = await timeRecordRepo.getStats();
      setStats(s);
      const records = await timeRecordRepo.getAll();
      const projectMap = new Map(projects.map(p => [p.id, { name: p.name, color: p.color }]));
      const today = new Date().toISOString().slice(0, 10);
      const todayRecords = records.filter(r => r.startTime.startsWith(today));
      setDistribution(
        (await import("@/lib/stats-utils")).calculateDistribution(todayRecords, projectMap)
      );
      setLoading(false);
    })();
  }, [projects, lastRecordTimestamp]);

  const activeProjects = projects.filter(p => !p.deletedAt && !p.isArchived);

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">📊 概览</h1>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  if (!stats || (stats.today === 0 && stats.week === 0)) {
    return (
      <div className="p-4 md:p-6">
        <EmptyState icon="📊" title="还没有数据" description="创建项目并开始计时后，这里会展示你的专注统计" action={{ label: "去创建项目", onClick: () => router.push("/projects") }} />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">📊 概览</h1>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard icon="☀️" label="今日" value={formatDuration(stats.today)} />
        <StatCard icon="📅" label="本周" value={formatDuration(stats.week)} />
        <StatCard icon="📆" label="本月" value={formatDuration(stats.month)} />
        <StatCard icon="🔥" label="连续天数" value={`${stats.streak} 天`} />
        <StatCard icon="🏆" label="最长单次" value={formatDuration(stats.longestSession)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-lg font-semibold mb-4 text-slate-900 dark:text-slate-100">今日项目分布</h2>
          {distribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={distribution} dataKey="duration" nameKey="projectName" cx="50%" cy="50%" innerRadius={60} outerRadius={100}>
                  {distribution.map(d => <Cell key={d.projectId} fill={d.projectColor} />)}
                </Pie>
                <RechartsTooltip formatter={(value) => formatDuration(Number(value))} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-400 text-sm text-center py-8">今日暂无记录</p>
          )}
        </Card>

        <Card>
          <h2 className="text-lg font-semibold mb-4 text-slate-900 dark:text-slate-100">快捷入口</h2>
          {activeProjects.length > 0 ? (
            <div className="space-y-2">
              {activeProjects.slice(0, 5).map(p => (
                <button key={p.id} onClick={() => router.push(`/timer?projectId=${p.id}`)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left">
                  <span className="text-lg">{p.icon}</span>
                  <span className="text-sm font-medium text-slate-900 dark:text-slate-100 flex-1">{p.name}</span>
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: p.color }} />
                </button>
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-sm text-center py-8">暂无活跃项目</p>
          )}
        </Card>
      </div>
    </motion.div>
  );
}
