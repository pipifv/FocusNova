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
    <TabsPrimitive.List className={`flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg ${className}`}>
      {children}
    </TabsPrimitive.List>
  );
}

export function TabsTrigger({ value, children, className = "", onClick }: TabsTriggerProps) {
  return (
    <TabsPrimitive.Trigger value={value} onClick={onClick}
      className={`px-3 py-1.5 text-sm rounded-md transition-all data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:shadow-sm text-slate-600 dark:text-slate-400 data-[state=active]:text-slate-900 dark:data-[state=active]:text-slate-100 min-h-[36px] ${className}`}>
      {children}
    </TabsPrimitive.Trigger>
  );
}

export function TabsContent({ value, children, className = "" }: TabsContentProps) {
  return <TabsPrimitive.Content value={value} className={className}>{children}</TabsPrimitive.Content>;
}
