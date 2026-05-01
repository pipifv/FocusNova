"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/timer", label: "计时", icon: "⏱️" },
  { href: "/projects", label: "项目", icon: "📁" },
  { href: "/stats", label: "统计", icon: "📊" },
  { href: "/galaxy", label: "宇宙", icon: "🌌" },
  { href: "/settings", label: "设置", icon: "⚙️" },
];

export function MobileTabBar() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 dark:bg-slate-950/90 backdrop-blur border-t border-slate-200 dark:border-slate-800 flex justify-around py-1">
      {TABS.map(tab => {
        const isActive = pathname === tab.href || (tab.href !== "/timer" && pathname.startsWith(tab.href)) || (tab.href === "/projects" && pathname === "/project");
        return (
          <Link key={tab.href} href={tab.href}
            className={`flex flex-col items-center px-3 py-1 text-xs min-w-[44px] min-h-[44px] justify-center transition-colors ${isActive ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 dark:text-slate-500"}`}>
            <span className="text-xl">{tab.icon}</span>
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
