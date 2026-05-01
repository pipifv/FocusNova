import { forwardRef, type ReactNode } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";

interface CardProps {
  hover?: boolean; children: ReactNode; className?: string;
  onClick?: () => void;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ hover = true, className = "", children, onClick }, ref) => {
    const motionProps: HTMLMotionProps<"div"> = {
      ref,
      whileHover: hover ? { translateY: -2 } : undefined,
      transition: { duration: 0.2, ease: "easeOut" as const },
      className: `rounded-xl border border-slate-200 dark:border-slate-800 p-4 md:p-6 bg-white dark:bg-slate-900 ${hover ? "hover:shadow-lg" : ""} ${className}`,
      onClick,
    };

    return <motion.div {...motionProps}>{children}</motion.div>;
  }
);
Card.displayName = "Card";
