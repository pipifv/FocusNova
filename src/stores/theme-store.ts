import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ThemeState { resolved: "dark"; }

export const useThemeStore = create<ThemeState>()(persist(
  () => ({ resolved: "dark" }),
  { name: "mindnova-theme" }
));
