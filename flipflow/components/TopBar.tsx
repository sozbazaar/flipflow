"use client";
import { useTheme } from "next-themes";
import { Sun, Moon, Monitor } from "lucide-react";
import { useEffect, useState } from "react";

export function TopBar() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const cycle = () => {
    if (theme === "light") setTheme("dark");
    else if (theme === "dark") setTheme("system");
    else setTheme("light");
  };

  const Icon = !mounted ? Monitor : theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;

  return (
    <header className="sticky top-0 z-50 h-14 flex items-center justify-between px-4 bg-white/90 dark:bg-[#1c1a17]/90 border-b border-stone-200 dark:border-stone-800 backdrop-blur-md">
      <div className="flex items-center gap-1.5">
        <span className="text-2xl">🔄</span>
        <span className="text-[17px] font-extrabold tracking-tight">
          Flip<span className="text-brand">Flow</span>
        </span>
      </div>
      <button
        onClick={cycle}
        className="w-9 h-9 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-500 dark:text-stone-400 hover:border-brand hover:text-brand transition-colors"
        aria-label="Toggle theme"
      >
        <Icon size={16} />
      </button>
    </header>
  );
}
