"use client";

import {
  StreamVideo,
  StreamVideoClient,
  type Call,
} from "@stream-io/video-react-sdk";
import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useState,
} from "react";
import { CallManager } from "@components/video/call-manager";
import type { AuthUser } from "@dtos/auth-dtos";
import { getProfileImageUrl } from "@lib/profile-image";
import { fetchStreamToken, streamApiKey } from "@lib/stream-token";
import { useAuth } from "@providers/auth-provider";

type VideoProviderProps = {
  children: React.ReactNode;
};

type VideoProviderState = {
  videoClient: StreamVideoClient | null;
  lobbyCall: Call | null;
  openLobby: (call: Call) => void;
  closeLobby: () => void;
};

const VideoProviderContext = createContext<VideoProviderState | undefined>(
  undefined,
);

let pendingVideoDisconnect: Promise<void> | undefined;

export function VideoProvider({ children }: VideoProviderProps) {
  const { authUser } = useAuth();
  const [videoClient, setVideoClient] = useState<StreamVideoClient | null>(
    null,
  );
  const [lobbyCall, setLobbyCall] = useState<Call | null>(null);

  const value: VideoProviderState = {
    videoClient,
    lobbyCall,
    openLobby: setLobbyCall,
    closeLobby: () => setLobbyCall(null),
  };

  return (
    <VideoProviderContext.Provider value={value}>
      {authUser && (
        <VideoClientConnector
          key={authUser.id}
          user={authUser}
          onClientChange={setVideoClient}
        />
      )}
      {children}
      {videoClient && (
        <StreamVideo client={videoClient}>
          <CallManager />
        </StreamVideo>
      )}
    </VideoProviderContext.Provider>
  );
}

type VideoClientConnectorProps = {
  user: AuthUser;
  onClientChange: (client: StreamVideoClient | null) => void;
};

function VideoClientConnector({
  user,
  onClientChange,
}: VideoClientConnectorProps) {
  const getUserData = useEffectEvent(() => ({
    id: user.id,
    name: `${user.firstName} ${user.lastName}`,
    image: getProfileImageUrl(user, window.location.origin),
  }));

  useEffect(() => {
    const streamUser = getUserData();
    let disposed = false;
    let releaseClient: (() => Promise<void>) | undefined;

    async function initializeClient() {
      // The SDK keeps the instance cached until disconnectUser finishes.
      await pendingVideoDisconnect;
      if (disposed) return;

      const client = StreamVideoClient.getOrCreateInstance({
        apiKey: streamApiKey,
        user: streamUser,
        tokenProvider: fetchStreamToken,
      });
      const subscription = client.state.connectedUser$.subscribe(
        (connectedUser) => {
          onClientChange(connectedUser?.id === streamUser.id ? client : null);
        },
      );
      releaseClient = () => {
        subscription.unsubscribe();
        return client.disconnectUser();
      };
    }

    initializeClient().catch((error) => {
      console.error("Could not initialize Stream Video", error);
    });

    return () => {
      disposed = true;
      if (releaseClient) {
        pendingVideoDisconnect = releaseClient().catch((error) => {
          console.error("Could not disconnect Stream Video", error);
        });
      }
      onClientChange(null);
    };
  }, [onClientChange]);

  return null;
}

export const useVideo = () => {
  const context = useContext(VideoProviderContext);

  if (context === undefined)
    throw new Error("useVideo must be used within a VideoProvider");

  return context;
};
