"use client";
import { useRef, useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";

interface LongPressButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  duration?: number;
}

export function LongPressButton({ onClick, children, className = "", duration = 1000 }: LongPressButtonProps) {
  const [progress, setProgress] = useState(0);
  const [pressing, setPressing] = useState(false);
  const [triggered, setTriggered] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startRef = useRef(0);
  const onClickRef = useRef(onClick);

  useEffect(() => {
    onClickRef.current = onClick;
  }, [onClick]);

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
    setTriggered(false);
    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startRef.current;
      const pct = Math.min((elapsed / duration) * 100, 100);
      setProgress(pct);
      if (pct >= 100 && !triggered) {
        setTriggered(true);
        clear();
        onClickRef.current();
      }
    }, 10);
  };

  return (
    <motion.button
      onMouseDown={onStart}
      onMouseUp={clear}
      onMouseLeave={clear}
      onTouchStart={onStart}
      onTouchEnd={clear}
      onTouchCancel={clear}
      className={`relative overflow-hidden transition-shadow duration-200 ${className}`}
      animate={triggered ? { x: [0, -3, 3, -3, 3, 0] } : {}}
      transition={{ duration: 0.2 }}
      whileTap={{ scale: 0.98 }}
      style={pressing ? { boxShadow: "0 0 20px rgba(176,122,122,0.25)" } : undefined}
    >
      {pressing && (
        <motion.div
          className="absolute inset-0 bg-[#B07A7A]/30 origin-left"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: progress / 100 }}
          transition={{ duration: 0.01 }}
        />
      )}
      <span className="relative z-10">
        {pressing ? `长按 ${((duration - (progress / 100) * duration) / 1000).toFixed(1)}s 确认` : children}
      </span>
    </motion.button>
  );
}
