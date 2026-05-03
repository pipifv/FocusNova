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
              className="min-w-[8rem] rounded-lg border border-[#1E1E2A] bg-[#111118] p-1 shadow-lg">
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
        danger ? "text-[#B07A7A] data-[highlighted]:bg-[#B07A7A]/10"
        : "text-[#E8E6F0] data-[highlighted]:bg-[#16161F]"
      }`}>
      {children}
    </DropdownPrimitive.Item>
  );
}
