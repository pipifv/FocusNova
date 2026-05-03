import { ReactNode } from "react";
import { Button } from "./Button";

interface EmptyStateProps {
  icon: string; title: string; description?: string; action?: { label: string; onClick: () => void };
  children?: ReactNode;
}

function SvgIcon({ d }: { d: string }) {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#6B6880" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4">
      <path d={d} />
    </svg>
  );
}

const iconMap: Record<string, string> = {
  "chart": "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
  "folder": "M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z",
  "clock": "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
  "note": "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
  "trash": "M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14",
};

export function EmptyState({ icon, title, description, action, children }: EmptyStateProps) {
  const d = iconMap[icon] || iconMap.folder;
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <SvgIcon d={d} />
      <h3 className="text-lg font-semibold text-[#E8E6F0]">{title}</h3>
      {description && <p className="text-sm text-[#6B6880] mt-1 max-w-sm">{description}</p>}
      {action && <Button className="mt-4" onClick={action.onClick}>{action.label}</Button>}
      {children}
    </div>
  );
}
