"use client";
import { useEffect } from "react";
import { Sparkles } from "@react-three/drei";
import { motion, AnimatePresence } from "framer-motion";
import type { PlanetLevel } from "@/types";

interface LevelUpEffectProps {
  show: boolean;
  level: PlanetLevel;
  planetColor: string;
  onComplete: () => void;
}

export function LevelUpEffect({ show, level, planetColor, onComplete }: LevelUpEffectProps) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(onComplete, 2500);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  return (
    <>
      {show && (
        <Sparkles count={50} scale={3} size={2} speed={0.5} color={planetColor} />
      )}
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.2, 1], opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none"
          >
            <div className="bg-slate-900/90 dark:bg-slate-100/90 text-white dark:text-slate-900 px-6 py-3 rounded-2xl text-lg font-bold shadow-2xl whitespace-nowrap">
              🎉 升级到 {level.name}！
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
