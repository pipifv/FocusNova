import { forwardRef, InputHTMLAttributes, ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string; error?: string; icon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, className = "", ...props }, ref) => {
    return (
      <div className="w-full">
        {label && <label className="block text-sm font-medium text-[#E8E6F0] mb-1">{label}</label>}
        <div className="relative">
          {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B6880]">{icon}</span>}
          <input
            ref={ref}
            className={`w-full rounded-lg border border-[#1E1E2A] bg-[#16161F] text-[#E8E6F0] placeholder:text-[#6B6880] px-3 py-2 text-sm min-h-[44px] focus:outline-none focus:ring-2 focus:ring-[#C5A059]/50 focus:border-transparent transition-shadow ${icon ? "pl-10" : ""} ${error ? "border-[#B07A7A] focus:ring-[#B07A7A]" : ""} ${className}`}
            {...props}
          />
        </div>
        {error && <p className="text-xs text-[#B07A7A] mt-1">{error}</p>}
      </div>
    );
  }
);
Input.displayName = "Input";
