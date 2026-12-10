"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { StreamChat } from "stream-chat";
import { useCreateChatClient } from "stream-chat-react";
import type { IApiResponse } from "@auxiliary/api-response";
import type { AuthUser } from "@dtos/auth-dtos";
import type { OrganizationMemeber } from "@dtos/organization-dtos";
import { api } from "@lib/axios-wrapper";
import { getProfileImageUrl } from "@lib/profile-image";
import { withRetry } from "@lib/with-retry";
import { useAuth } from "@providers/auth-provider";

type ChatProviderProps = {
  children: React.ReactNode;
};

type ChatProviderState = {
  streamChat: StreamChat | null;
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

async function fetchStreamToken() {
  const { data } = await withRetry(
    () => api.get<IApiResponse<{ token: string }>>("/stream/token"),
    { retries: 3 },
  );
  return data.token;
}

export function ChatProvider({ children }: ChatProviderProps) {
  const { authUser } = useAuth();
  const [streamChat, setStreamChat] = useState<StreamChat | null>(null);
  const [organizationMembers, setOrganizationMembers] = useState<
    OrganizationMemeber[]
  >([]);

  const value: ChatProviderState = {
    streamChat,
    organizationMembers,
    setOrganizationMembers,
  };

  return (
    <ChatProviderContext.Provider value={value}>
      {authUser && (
        <StreamChatConnector
          key={authUser.id}
          user={authUser}
          onClientChange={setStreamChat}
        />
      )}
      {children}
    </ChatProviderContext.Provider>
  );
}

type StreamChatConnectorProps = {
  user: AuthUser;
  onClientChange: (client: StreamChat | null) => void;
};

function StreamChatConnector({ user, onClientChange }: StreamChatConnectorProps) {
  const client = useCreateChatClient({
    apiKey: STREAM_CHAT_API_KEY,
    tokenOrProvider: fetchStreamToken,
    userData: {
      id: user.id,
      name: `${user.firstName} ${user.lastName}`,
      image: getProfileImageUrl(user, window.location.origin),
    },
  });

  useEffect(() => {
    onClientChange(client);
    return () => onClientChange(null);
  }, [client, onClientChange]);

  return null;
}

export const useChat = () => {
  const context = useContext(ChatProviderContext);

  if (context === undefined)
    throw new Error("useChat must be used within a ChatProvider");

  return context;
};
