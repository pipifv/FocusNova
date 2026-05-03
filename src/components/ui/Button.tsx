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
  primary: "bg-gradient-to-br from-[#C5A059] to-[#D4B06A] text-[#08080D] hover:shadow-[0_0_16px_rgba(197,160,89,0.25)] shadow-sm",
  secondary: "bg-[#16161F] text-[#E8E6F0] hover:bg-[#1E1E2A] border border-[#1E1E2A]",
  ghost: "text-[#6B6880] hover:bg-[#111118] hover:text-[#E8E6F0]",
  danger: "bg-[#B07A7A] text-[#08080D] hover:bg-[#C08A8A] shadow-sm",
};

const sizeStyles: Record<Size, string> = {
  sm: "px-2.5 py-1.5 text-xs rounded-md min-h-[36px]",
  md: "px-4 py-2 text-sm rounded-lg min-h-[40px]",
  lg: "px-6 py-3 text-base rounded-lg min-h-[48px]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, asChild, className = "", children, disabled, onClick, type = "button", ...rest }, ref) => {
    const motionProps: HTMLMotionProps<"button"> = {
      whileHover: disabled ? undefined : { scale: 1.02 },
      whileTap: disabled ? undefined : { scale: 0.98 },
      transition: { duration: 0.15, ease: "easeOut" as const },
      className: `inline-flex items-center justify-center gap-2 font-medium transition-all cursor-pointer ${variantStyles[variant]} ${sizeStyles[size]} ${disabled || loading ? "opacity-50 cursor-not-allowed" : ""} ${className}`,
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
