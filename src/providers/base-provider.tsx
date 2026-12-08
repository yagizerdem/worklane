"use client";

import { TooltipProvider } from "@components/ui/tooltip";
import type { AuthUser } from "@dtos/auth-dtos";
import { AuthProvider } from "@providers/auth-provider";
import { ThemeProvider } from "@providers/theme-provider";

type BaseProviderProps = {
  children: React.ReactNode;
  initialUser?: AuthUser | null;
};

export function BaseProvider({ children, initialUser }: BaseProviderProps) {
  return (
    <ThemeProvider defaultTheme="system" storageKey="worklane-ui-theme">
      <AuthProvider initialUser={initialUser}>
        <TooltipProvider>{children}</TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
