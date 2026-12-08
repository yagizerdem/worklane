"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { Button } from "@components/ui/button";
import { cn } from "@lib/utils";
import { useTheme } from "@providers/theme-provider";

type ThemeToggleProps = {
  className?: string;
};

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { setTheme } = useTheme();

  function toggleTheme() {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "light" : "dark");
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className={cn("relative overflow-hidden", className)}
    >
      <SunIcon className="size-4 rotate-0 scale-100 transition-all duration-500 ease-out group-hover/button:rotate-45 dark:-rotate-90 dark:scale-0 motion-reduce:transition-none" />
      <MoonIcon className="absolute size-4 rotate-90 scale-0 transition-all duration-500 ease-out group-hover/button:-rotate-12 dark:rotate-0 dark:scale-100 motion-reduce:transition-none" />
    </Button>
  );
}
