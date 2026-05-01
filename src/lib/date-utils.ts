import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, startOfDay, endOfDay, getWeek, getYear, format, differenceInDays, eachDayOfInterval, isSameDay } from "date-fns";

export function getWeekKey(date: Date = new Date()): string {
  return `${getYear(date)}-W${String(getWeek(date, { weekStartsOn: 1 })).padStart(2, "0")}`;
}

export function getDateRange(type: "day"|"week"|"month"|"year", date = new Date()): { start: Date; end: Date } {
  switch(type) {
    case "day": return { start: startOfDay(date), end: endOfDay(date) };
    case "week": return { start: startOfWeek(date, { weekStartsOn: 1 }), end: endOfWeek(date, { weekStartsOn: 1 }) };
    case "month": return { start: startOfMonth(date), end: endOfMonth(date) };
    case "year": return { start: startOfYear(date), end: endOfYear(date) };
  }
}

export function formatDate(date: Date | string, fmt = "yyyy-MM-dd"): string { return format(new Date(date), fmt); }
export function getDayKey(date = new Date()): string { return format(date, "yyyy-MM-dd"); }
export function daysBetween(start: Date, end: Date): number { return differenceInDays(end, start); }
export function eachDay(start: Date, end: Date): Date[] { return eachDayOfInterval({ start, end }); }
export { startOfDay, endOfDay, isSameDay, differenceInDays };
