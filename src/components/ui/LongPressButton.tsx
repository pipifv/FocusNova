"use client";
import { useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";

interface LongPressButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  duration?: number;
}

export function LongPressButton({ onClick, children, className = "", duration = 2000 }: LongPressButtonProps) {
  const [progress, setProgress] = useState(0);
  const [pressing, setPressing] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startRef = useRef(0);

  const clear = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setPressing(false);
    setProgress(0);
  }, []);

  const onStart = () => {
    startRef.current = Date.now();
    setPressing(true);
    setProgress(0);
    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startRef.current;
      const pct = Math.min((elapsed / duration) * 100, 100);
      setProgress(pct);
      if (pct >= 100) {
        clear();
        onClick();
      }
    }, 30);
  };

  return (
    <motion.button
      onMouseDown={onStart}
      onMouseUp={clear}
      onMouseLeave={clear}
      onTouchStart={onStart}
      onTouchEnd={clear}
      onTouchCancel={clear}
      className={`relative overflow-hidden ${className}`}
      whileTap={{ scale: 0.98 }}
    >
      {pressing && (
        <motion.div
          className="absolute inset-0 bg-red-600/30 dark:bg-red-500/30 origin-left"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: progress / 100 }}
          transition={{ duration: 0.03 }}
        />
      )}
      <span className="relative z-10">
        {pressing ? `长按 ${(2 - (progress / 100) * 2).toFixed(1)}s 确认` : children}
      </span>
    </motion.button>
  );
}
