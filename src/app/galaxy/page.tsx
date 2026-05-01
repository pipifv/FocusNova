"use client";
import dynamic from "next/dynamic";
import { useEffect } from "react";
import { useProjectStore } from "@/stores/project-store";

const GalaxyScene = dynamic(() => import("@/components/galaxy/GalaxyScene"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="animate-pulse text-slate-400">加载宇宙中...</div>
    </div>
  ),
});

export default function GalaxyPage() {
  const { loadProjects } = useProjectStore();

  useEffect(() => { loadProjects(); }, []);

  return (
    <div className="h-full w-full">
      <GalaxyScene />
    </div>
  );
}
