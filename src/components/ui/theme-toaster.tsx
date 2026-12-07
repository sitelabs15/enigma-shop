"use client";

import { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/sonner";

export function ThemeToaster() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    // Tema claro por defecto (sin depender de prefers-color-scheme).
    const initialTheme = stored === "dark" ? "dark" : "light";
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
      setTheme(stored === "dark" ? "dark" : "light");
    };

    // Check on mount and periodically
    checkTheme();
    const interval = setInterval(checkTheme, 500);
    return () => clearInterval(interval);
  }, []);

  return <Toaster position="bottom-right" theme={theme} />;
}
