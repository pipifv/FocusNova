"use client";
import { createContext, useContext, useEffect, ReactNode } from "react";

const ThemeContext = createContext<{ resolved: "dark" }>({ resolved: "dark" });

export function ThemeProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return <ThemeContext.Provider value={{ resolved: "dark" }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
