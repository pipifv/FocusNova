import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Theme } from "@/types";

interface ThemeState { theme: Theme; setTheme: (theme: Theme) => void; resolvedTheme: "light" | "dark"; }

export const useThemeStore = create<ThemeState>()(persist(
  (set) => ({
    theme: "auto", resolvedTheme: "light",
    setTheme: (theme: Theme) => {
      const resolved = theme === "auto" ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : theme;
      set({ theme, resolvedTheme: resolved });
      document.documentElement.classList.toggle("dark", resolved === "dark");
    },
  }),
  { name: "focusnova-theme" }
));
