"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { StreamChat } from "stream-chat";
import type { IApiResponse } from "@auxiliary/api-response";
import type { OrganizationMemeber } from "@dtos/organization-dtos";
import { api } from "@lib/axios-wrapper";
import { useAuth } from "@providers/auth-provider";
import { withRetry } from "@lib/with-retry";

type ChatProviderProps = {
  children: React.ReactNode;
};

type ChatProviderState = {
  streamChat: StreamChat;
  organizationMembers: OrganizationMemeber[];
  setOrganizationMembers: (organizationMembers: OrganizationMemeber[]) => void;
};

const ChatProviderContext = createContext<ChatProviderState | undefined>(
  undefined,
);

const STREAM_CHAT_API_KEY =
  process.env.NEXT_PUBLIC_STREAM_CHAT_API_KEY ??
  (() => {
    throw new Error(
      "NEXT_PUBLIC_STREAM_CHAT_API_KEY environment variable must be defined",
    );
  })();
const client = StreamChat.getInstance(STREAM_CHAT_API_KEY);

export function ChatProvider({ children }: ChatProviderProps) {
  const { authUser } = useAuth();
  const [organizationMembers, setOrganizationMembers] = useState<
    OrganizationMemeber[]
  >([]);

  const value: ChatProviderState = {
    streamChat: client,
    organizationMembers,
    setOrganizationMembers,
  };

  const fetchStreamToken = async () => {
    const { data } = await withRetry(
      () => api.get<IApiResponse<{ token: string }>>("/stream/token"),
      {
        retries: 3,
      },
    );
    return data.token;
  };

  useEffect(() => {
    if (!authUser) return;

    client.connectUser(
      {
        id: authUser.id,
        name: `${authUser.firstName} ${authUser.lastName}`,
      },
      fetchStreamToken,
    );

    return () => {
      client.disconnectUser();
    };
  }, [authUser]);

  return (
    <ChatProviderContext.Provider value={value}>
      {children}
    </ChatProviderContext.Provider>
  );
}

export const useChat = () => {
  const context = useContext(ChatProviderContext);

  if (context === undefined)
    throw new Error("useChat must be used within a ChatProvider");

  return context;
};
