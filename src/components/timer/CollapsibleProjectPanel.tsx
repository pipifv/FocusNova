"use client";
import { motion, AnimatePresence } from "framer-motion";

interface CollapsibleProjectPanelProps {
  isCollapsed: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

export function CollapsibleProjectPanel({
  isCollapsed,
  onToggle,
  children,
}: CollapsibleProjectPanelProps) {
  return (
    <AnimatePresence mode="wait">
      {isCollapsed ? (
        <motion.div
          key="collapsed"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          className="overflow-hidden"
        >
          <div className="flex items-center justify-center py-3 border-t border-[#1E1E2A]/50">
            <button
              onClick={onToggle}
              className="flex items-center gap-1.5 text-xs text-[#6B6880] hover:text-[#C5A059] transition-colors duration-200 py-1 px-3 rounded-md hover:bg-[#111118]"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-transform duration-200"
              >
                <path d="m18 15-6-6-6 6" />
              </svg>
              <span>展开项目列表</span>
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="expanded"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          className="overflow-hidden"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
