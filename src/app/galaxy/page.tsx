"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import { useProjectStore } from "@/stores/project-store";

const GalaxyScene = dynamic(() => import("@/components/galaxy/GalaxyScene"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <div className="animate-pulse text-[#6B6880]">加载宇宙中...</div>
    </div>
  ),
});

function MouseHandler({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [cameraConfig, setCameraConfig] = useState({
    distance: 20,
    rotX: -0.3,
  });
  const targetRef = useRef({ distance: 20, rotX: -0.3 });
  const outTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    targetRef.current.distance = Math.max(5, Math.min(40,
      targetRef.current.distance + e.deltaY * 0.02
    ));
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const normalizedY = e.clientY / window.innerHeight;
    targetRef.current.rotX = -0.6 + normalizedY * 1.6;
    if (outTimerRef.current) clearTimeout(outTimerRef.current);
    outTimerRef.current = null;
  }, []);

  const handleMouseLeave = useCallback(() => {
    outTimerRef.current = setTimeout(() => {
      targetRef.current.rotX = -0.3;
      targetRef.current.distance = 20;
    }, 2000);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.addEventListener("wheel", handleWheel, { passive: false });
    container.addEventListener("mousemove", handleMouseMove);
    container.addEventListener("mouseleave", handleMouseLeave);
    return () => {
      container.removeEventListener("wheel", handleWheel);
      container.removeEventListener("mousemove", handleMouseMove);
      container.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [handleWheel, handleMouseMove, handleMouseLeave]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCameraConfig(prev => ({
        distance: prev.distance + (targetRef.current.distance - prev.distance) * 0.08,
        rotX: prev.rotX + (targetRef.current.rotX - prev.rotX) * 0.08,
      }));
    }, 16);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full"
      style={{
        background: "radial-gradient(circle at center, #050505 0%, #0b0b10 100%)",
      }}
    >
      {children}
    </div>
  );
}

export default function GalaxyPage() {
  const { loadProjects } = useProjectStore();

  useEffect(() => { loadProjects(); }, []);

  return (
    <div className="h-full w-full">
      <MouseHandler>
        <GalaxyScene />
      </MouseHandler>
    </div>
  );
}
