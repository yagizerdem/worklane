"use client";

import { TooltipProvider } from "@components/ui/tooltip";
import { ThemeProvider } from "@providers/theme-provider";

type BaseProviderProps = {
  children: React.ReactNode;
};

export function BaseProvider({ children }: BaseProviderProps) {
  return (
    <ThemeProvider defaultTheme="system" storageKey="worklane-ui-theme">
      <TooltipProvider>{children}</TooltipProvider>
    </ThemeProvider>
  );
}
