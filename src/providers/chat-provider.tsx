"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { StreamChat } from "stream-chat";
import { useCreateChatClient } from "stream-chat-react";
import type { AuthUser } from "@dtos/auth-dtos";
import type { OrganizationMemeber } from "@dtos/organization-dtos";
import { getProfileImageUrl } from "@lib/profile-image";
import { fetchStreamToken, streamApiKey } from "@lib/stream-token";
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

function StreamChatConnector({
  user,
  onClientChange,
}: StreamChatConnectorProps) {
  const client = useCreateChatClient({
    apiKey: streamApiKey,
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
