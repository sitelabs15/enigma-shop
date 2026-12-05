"use client";

import { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/sonner";

export function ThemeToaster() {
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme = stored
      ? stored === "dark"
        ? "dark"
        : "light"
      : prefersDark
        ? "dark"
        : "light";
    setTheme(initialTheme);

    const handler = (e: StorageEvent) => {
      if (e.key === "theme") {
        setTheme(e.newValue === "dark" ? "dark" : "light");
      }
    };

    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  // Also listen for theme changes from the same window
  useEffect(() => {
    const checkTheme = () => {
      const stored = localStorage.getItem("theme");
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const currentTheme = stored
        ? stored === "dark"
          ? "dark"
          : "light"
        : prefersDark
          ? "dark"
          : "light";
      setTheme(currentTheme);
    };

    // Check on mount and periodically
    checkTheme();
    const interval = setInterval(checkTheme, 500);
    return () => clearInterval(interval);
  }, []);

  return <Toaster position="bottom-right" theme={theme} />;
}
