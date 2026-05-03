"use client";
import { ReactNode } from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";

interface TabsProps { defaultValue: string; children: ReactNode; className?: string; }
interface TabsListProps { children: ReactNode; className?: string; }
interface TabsTriggerProps { value: string; children: ReactNode; className?: string; onClick?: () => void; }
interface TabsContentProps { value: string; children: ReactNode; className?: string; }

export function Tabs({ defaultValue, children, className = "" }: TabsProps) {
  return <TabsPrimitive.Root defaultValue={defaultValue} className={className}>{children}</TabsPrimitive.Root>;
}

export function TabsList({ children, className = "" }: TabsListProps) {
  return (
    <TabsPrimitive.List className={`flex gap-1 p-1 bg-[#16161F] rounded-lg border border-[#1E1E2A] ${className}`}>
      {children}
    </TabsPrimitive.List>
  );
}

export function TabsTrigger({ value, children, className = "", onClick }: TabsTriggerProps) {
  return (
    <TabsPrimitive.Trigger value={value} onClick={onClick}
      className={`px-4 py-2 text-sm rounded-lg transition-all duration-200 data-[state=active]:bg-[#111118] data-[state=active]:text-[#E8E6F0] data-[state=active]:shadow-[0_0_12px_rgba(197,160,89,0.12)] text-[#6B6880] min-h-[40px] ${className}`}>
      {children}
    </TabsPrimitive.Trigger>
  );
}

export function TabsContent({ value, children, className = "" }: TabsContentProps) {
  return <TabsPrimitive.Content value={value} className={className}>{children}</TabsPrimitive.Content>;
}
