"use client";
import { ReactNode } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { Sidebar } from "./Sidebar";
import { MobileTabBar } from "./MobileTabBar";

export function AppShell({ children }: { children: ReactNode }) {
  const isMobile = useMediaQuery("(max-width: 767px)");

  if (isMobile) {
    return (
      <div className="flex flex-col h-dvh bg-[#08080D]">
        <main className="flex-1 overflow-y-auto">{children}</main>
        <MobileTabBar />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#08080D]">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
