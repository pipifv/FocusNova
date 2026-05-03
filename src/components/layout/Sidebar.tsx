"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

const NAV_ITEMS = [
  { href: "/", label: "计时", icon: "M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z" },
  { href: "/timer", label: "概览", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
  { href: "/projects", label: "项目", icon: "M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" },
  { href: "/stats", label: "统计", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
  { href: "/galaxy", label: "宇宙", icon: "M12 2a10 10 0 100 20 10 10 0 000-20z M7 7h10 M7 12h10 M7 17h5" },
  { href: "/notes", label: "笔记", icon: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" },
  { href: "/deadlines", label: "截止", icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
  { href: "/settings", label: "设置", icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z" },
];

function NavIcon({ d, active }: { d: string; active: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke={active ? "#C5A059" : "#6B6880"} strokeWidth="1.5"
      strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    NAV_ITEMS.forEach(item => {
      if (item.href !== pathname) router.prefetch(item.href);
    });
  }, [pathname, router]);

  return (
    <aside className="w-16 lg:w-56 flex-shrink-0 border-r border-[#1E1E2A] flex flex-col py-4">
      <div className="px-3 mb-6">
        <h1 className="text-lg font-bold hidden lg:block text-[#C5A059]">MindNova</h1>
        <div className="text-2xl lg:hidden text-center text-[#C5A059]">✦</div>
      </div>
      <nav className="flex-1 space-y-1 px-2">
        {NAV_ITEMS.map(item => {
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href)) || (item.href === "/projects" && pathname === "/project") || (item.href === "/notes" && pathname === "/note");
          return (
            <Link key={item.href} href={item.href} prefetch={true}
              className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ease-out ${
                isActive
                  ? "bg-[#C5A059]/10 text-[#C5A059] font-medium shadow-[0_0_12px_rgba(197,160,89,0.15)]"
                  : "text-[#6B6880] hover:bg-[#111118] hover:text-[#E8E6F0]"
              }`}>
              {/* Gold hairline left indicator for active item */}
              {isActive && (
                <span className="absolute left-0 top-1.5 bottom-1.5 w-px rounded-full bg-gradient-to-b from-transparent via-[#C5A059] to-transparent" />
              )}
              <NavIcon d={item.icon} active={isActive} />
              <span className="hidden lg:inline">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
