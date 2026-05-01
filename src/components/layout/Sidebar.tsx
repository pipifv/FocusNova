"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

const NAV_ITEMS = [
  { href: "/", label: "概览", icon: "📊" },
  { href: "/timer", label: "计时", icon: "⏱️" },
  { href: "/projects", label: "项目", icon: "📁" },
  { href: "/stats", label: "统计", icon: "📈" },
  { href: "/galaxy", label: "宇宙", icon: "🌌" },
  { href: "/notes", label: "笔记", icon: "📝" },
  { href: "/deadlines", label: "截止", icon: "⏰" },
  { href: "/settings", label: "设置", icon: "⚙️" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    NAV_ITEMS.forEach(item => {
      if (item.href !== pathname) router.prefetch(item.href);
    });
  }, [pathname, router]);

  return (
    <aside className="w-16 lg:w-56 flex-shrink-0 border-r border-slate-200 dark:border-slate-800 flex flex-col py-4">
      <div className="px-3 mb-6">
        <h1 className="text-lg font-bold hidden lg:block text-indigo-600 dark:text-indigo-400">FocusNova</h1>
        <div className="text-2xl lg:hidden text-center">🌌</div>
      </div>
      <nav className="flex-1 space-y-1 px-2">
        {NAV_ITEMS.map(item => {
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href)) || (item.href === "/projects" && pathname === "/project") || (item.href === "/notes" && pathname === "/note");
          return (
            <Link key={item.href} href={item.href} prefetch={true}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 hover:scale-[1.02] ${
                isActive ? "bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-medium"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"}`}>
              <span className="text-lg">{item.icon}</span>
              <span className="hidden lg:inline">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
