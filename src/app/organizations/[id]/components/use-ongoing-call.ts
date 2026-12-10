"use client";

import type { Call } from "@stream-io/video-react-sdk";
import { useEffect, useState } from "react";
import { useVideo } from "@providers/video-provider";

const callLifecycleEvents = [
  "call.created",
  "call.session_started",
  "call.session_ended",
  "call.ended",
] as const;

type OngoingCall = {
  channelId: string;
  call: Call;
};

export function useOngoingCall(channelId: string | null) {
  const { videoClient } = useVideo();
  const [ongoingCall, setOngoingCall] = useState<OngoingCall | null>(null);

  useEffect(() => {
    if (!videoClient || !channelId) return;
    let cancelled = false;

    function refresh() {
      videoClient
        ?.queryCalls({
          filter_conditions: {
            "custom.conversation_key": channelId,
            ongoing: true,
          },
          limit: 1,
          watch: true,
        })
        .then(({ calls }) => {
          if (cancelled || !channelId) return;
          setOngoingCall(calls[0] ? { channelId, call: calls[0] } : null);
        })
        .catch(console.error);
    }

    refresh();
    const unsubscribers = callLifecycleEvents.map((eventName) =>
      videoClient.on(eventName, refresh),
    );

    return () => {
      cancelled = true;
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [videoClient, channelId]);

  return ongoingCall?.channelId === channelId ? ongoingCall.call : null;
}
