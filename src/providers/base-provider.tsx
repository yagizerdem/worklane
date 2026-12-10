"use client";

import { TooltipProvider } from "@components/ui/tooltip";
import { AppProvider } from "@providers/app-provider";
import { AuthProvider } from "@providers/auth-provider";
import { ChatProvider } from "@providers/chat-provider";
import { QueryProvider } from "@providers/query-provider";
import { ThemeProvider } from "@providers/theme-provider";
import { VideoProvider } from "@providers/video-provider";

type BaseProviderProps = {
  children: React.ReactNode;
};

export function BaseProvider({ children }: BaseProviderProps) {
  return (
    <ThemeProvider defaultTheme="system" storageKey="worklane-ui-theme">
      <QueryProvider>
        <AppProvider>
          <AuthProvider>
            <ChatProvider>
              <VideoProvider>
                <TooltipProvider>{children}</TooltipProvider>
              </VideoProvider>
            </ChatProvider>
          </AuthProvider>
        </AppProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}
