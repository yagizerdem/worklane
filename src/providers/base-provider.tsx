"use client";

import { TooltipProvider } from "@components/ui/tooltip";
import { AppProvider } from "@providers/app-provider";
import { AuthProvider } from "@providers/auth-provider";
import { QueryProvider } from "@providers/query-provider";
import { ThemeProvider } from "@providers/theme-provider";

type BaseProviderProps = {
  children: React.ReactNode;
};

export function BaseProvider({ children }: BaseProviderProps) {
  return (
    <ThemeProvider defaultTheme="system" storageKey="worklane-ui-theme">
      <QueryProvider>
        <AppProvider>
          <AuthProvider>
            <TooltipProvider>{children}</TooltipProvider>
          </AuthProvider>
        </AppProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}
