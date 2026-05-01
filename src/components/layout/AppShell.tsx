"use client";
import { ReactNode, useEffect } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { Sidebar } from "./Sidebar";
import { MobileTabBar } from "./MobileTabBar";

export function AppShell({ children }: { children: ReactNode }) {
  const isMobile = useMediaQuery("(max-width: 767px)");

  useEffect(() => {
    const stored = localStorage.getItem("focusnova-theme");
    if (stored) {
      try {
        const { state } = JSON.parse(stored);
        const resolved = state?.theme === "dark" || (state?.theme === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
        document.documentElement.classList.toggle("dark", resolved);
      } catch {}
    }
  }, []);

  if (isMobile) {
    return (
      <div className="flex flex-col h-dvh bg-white dark:bg-slate-950">
        <main className="flex-1 overflow-y-auto">{children}</main>
        <MobileTabBar />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-white dark:bg-slate-950">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
