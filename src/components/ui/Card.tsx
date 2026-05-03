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
      className: `rounded-xl border border-[#1E1E2A] p-4 md:p-6 bg-[#111118] relative overflow-hidden ${
        hover
          ? "hover:border-[#C5A059]/40 hover:shadow-[0_0_20px_rgba(197,160,89,0.08)]"
          : ""
      } ${className}`,
      onClick,
    };
    return (
      <motion.div {...motionProps}>
        {/* micro-noise overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.015]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            backgroundRepeat: "repeat",
            backgroundSize: "256px 256px",
          }}
        />
        {children}
      </motion.div>
    );
  }
);
Card.displayName = "Card";
