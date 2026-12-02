"use client";

import { useCallback } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle({ className }: { className: string }) {
  const toggle = useCallback(() => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("tripz-theme", next ? "dark" : "light");
    } catch {
      /* storage may be unavailable (private mode); the theme still applies for this visit */
    }
  }, []);

  return (
    <button
      type="button"
      aria-label="Đổi giao diện sáng/tối"
      onClick={toggle}
      className={`grid size-9 shrink-0 place-items-center rounded-lg outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      <Moon className="size-4 dark:hidden" aria-hidden="true" />
      <Sun className="hidden size-4 dark:block" aria-hidden="true" />
    </button>
  );
}
