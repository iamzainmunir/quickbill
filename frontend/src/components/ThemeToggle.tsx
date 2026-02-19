"use client";

import { useTheme } from "./ThemeProvider";

export function ThemeToggle() {
  const { theme, setTheme, resolved } = useTheme();

  return (
    <div className="flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-100/50 dark:bg-zinc-800/50 p-0.5">
      <button
        type="button"
        onClick={() => setTheme("light")}
        title="Light"
        className={`rounded-md px-2.5 py-1 text-sm transition ${
          (theme === "light" || (theme === "system" && resolved === "light"))
            ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm"
            : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"
        }`}
      >
        Light
      </button>
      <button
        type="button"
        onClick={() => setTheme("dark")}
        title="Dark"
        className={`rounded-md px-2.5 py-1 text-sm transition ${
          (theme === "dark" || (theme === "system" && resolved === "dark"))
            ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm"
            : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"
        }`}
      >
        Dark
      </button>
      <button
        type="button"
        onClick={() => setTheme("system")}
        title="System"
        className={`rounded-md px-2.5 py-1 text-sm transition ${
          theme === "system"
            ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm"
            : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"
        }`}
      >
        System
      </button>
    </div>
  );
}
