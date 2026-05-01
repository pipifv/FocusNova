import { forwardRef, type ReactNode } from "react";
import { Slot } from "@radix-ui/react-slot";
import { motion, type HTMLMotionProps } from "framer-motion";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps {
  variant?: Variant; size?: Size; loading?: boolean; asChild?: boolean;
  className?: string; children?: ReactNode; disabled?: boolean;
  onClick?: () => void; type?: "button" | "submit" | "reset";
}

const variantStyles: Record<Variant, string> = {
  primary: "bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 shadow-sm",
  secondary: "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700",
  ghost: "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800",
  danger: "bg-rose-600 text-white hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600 shadow-sm",
};

const sizeStyles: Record<Size, string> = {
  sm: "px-2.5 py-1.5 text-xs rounded-md min-h-[36px]",
  md: "px-4 py-2 text-sm rounded-lg min-h-[44px]",
  lg: "px-6 py-3 text-base rounded-lg min-h-[52px]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, asChild, className = "", children, disabled, onClick, type = "button", ...rest }, ref) => {
    const motionProps: HTMLMotionProps<"button"> = {
      whileHover: disabled ? undefined : { scale: 1.02 },
      whileTap: disabled ? undefined : { scale: 0.98 },
      transition: { duration: 0.15, ease: "easeOut" as const },
      className: `inline-flex items-center justify-center gap-2 font-medium transition-colors cursor-pointer ${variantStyles[variant]} ${sizeStyles[size]} ${disabled || loading ? "opacity-50 cursor-not-allowed" : ""} ${className}`,
      disabled: disabled || loading,
      onClick,
      type,
      ...rest as Record<string, unknown>,
    };

    if (asChild) {
      return (
        <Slot ref={ref} className={motionProps.className} {...rest as Record<string, unknown>}>
          {loading && <Spinner />}
          {children}
        </Slot>
      );
    }

    return (
      <motion.button ref={ref} {...motionProps}>
        {loading && <Spinner />}
        {children}
      </motion.button>
    );
  }
);
Button.displayName = "Button";

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}
