"use client";
import { ReactNode } from "react";
import * as DropdownPrimitive from "@radix-ui/react-dropdown-menu";
import { motion, AnimatePresence } from "framer-motion";

interface DropdownProps {
  trigger: ReactNode; children: ReactNode; align?: "start" | "center" | "end";
}

export function Dropdown({ trigger, children, align = "start" }: DropdownProps) {
  return (
    <DropdownPrimitive.Root>
      <DropdownPrimitive.Trigger asChild>{trigger}</DropdownPrimitive.Trigger>
      <AnimatePresence>
        <DropdownPrimitive.Portal>
          <DropdownPrimitive.Content align={align} className="z-50" asChild>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.12 }}
              className="min-w-[8rem] rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 shadow-lg">
              {children}
            </motion.div>
          </DropdownPrimitive.Content>
        </DropdownPrimitive.Portal>
      </AnimatePresence>
    </DropdownPrimitive.Root>
  );
}

export function DropdownItem({ children, onClick, danger }: { children: ReactNode; onClick?: () => void; danger?: boolean }) {
  return (
    <DropdownPrimitive.Item onClick={onClick}
      className={`flex items-center gap-2 px-2 py-1.5 text-sm rounded-md cursor-pointer min-h-[36px] outline-none transition-colors ${
        danger ? "text-rose-600 dark:text-rose-400 data-[highlighted]:bg-rose-50 dark:data-[highlighted]:bg-rose-950"
        : "text-slate-700 dark:text-slate-300 data-[highlighted]:bg-slate-100 dark:data-[highlighted]:bg-slate-800"
      }`}>
      {children}
    </DropdownPrimitive.Item>
  );
}
