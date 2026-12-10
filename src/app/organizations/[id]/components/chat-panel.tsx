"use client";

import {
  ArrowLeftIcon,
  MessageCircleIcon,
  MessageSquareWarningIcon,
} from "lucide-react";
import {
  useEffect,
  useEffectEvent,
  useState,
  useSyncExternalStore,
} from "react";
import type { Channel as StreamChannel } from "stream-chat";
import {
  ChannelHeader,
  Chat,
  MessageComposer,
  MessageList,
  ThreadHeader,
  useWorkspaceNavigation,
} from "stream-chat-react";
import {
  ChannelSlot,
  ChatView,
  ThreadSlot,
  type LayoutDescriptor,
} from "stream-chat-react/slot-layout";
import type { IApiResponse } from "@auxiliary/api-response";
import { Button } from "@components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@components/ui/empty";
import { Spinner } from "@components/ui/spinner";
import type { OrganizationMemeber } from "@dtos/organization-dtos";
import type { StreamChannelDto } from "@dtos/stream-dtos";
import { api } from "@lib/axios-wrapper";
import { cn } from "@lib/utils";
import { useChat } from "@providers/chat-provider";
import { useTheme } from "@providers/theme-provider";

const layouts: LayoutDescriptor[] = [
  { id: "channels", slots: ["channel", "thread"] },
];

const darkQuery = "(prefers-color-scheme: dark)";

function subscribeToSystemTheme(onChange: () => void) {
  const query = window.matchMedia(darkQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function useIsDarkTheme() {
  const { theme } = useTheme();
  const prefersDark = useSyncExternalStore(
    subscribeToSystemTheme,
    () => window.matchMedia(darkQuery).matches,
    () => false,
  );

  return theme === "dark" || (theme === "system" && prefersDark);
}

type DirectChannelState =
  | { memberId: string; channel: StreamChannel; hasError: false }
  | { memberId: string; channel: null; hasError: true };

type ChatPanelProps = {
  organizationId: string;
  member: OrganizationMemeber | null;
  onBack: () => void;
};

export function ChatPanel({ organizationId, member, onBack }: ChatPanelProps) {
  const { streamChat } = useChat();
  const isDarkTheme = useIsDarkTheme();
  const [directChannel, setDirectChannel] =
    useState<DirectChannelState | null>(null);
  const memberId = member?.id;

  useEffect(() => {
    if (!streamChat || !memberId) return;
    let cancelled = false;

    async function openDirectChannel(
      client: NonNullable<typeof streamChat>,
      destMemberId: string,
    ) {
      try {
        const { data } = await api.post<IApiResponse<StreamChannelDto>>(
          "/stream/channels",
          { organizationId, destMemberId },
        );
        const channel = await client.channel(data.type, data.id).watch();
        if (!cancelled) {
          setDirectChannel({ memberId: destMemberId, channel, hasError: false });
        }
      } catch {
        if (!cancelled) {
          setDirectChannel({
            memberId: destMemberId,
            channel: null,
            hasError: true,
          });
        }
      }
    }

    openDirectChannel(streamChat, memberId);

    return () => {
      cancelled = true;
    };
  }, [streamChat, organizationId, memberId]);

  const current =
    directChannel && directChannel.memberId === memberId ? directChannel : null;

  return (
    <section
      aria-label="Direct messages"
      className={cn(
        "min-h-0 min-w-0 flex-1 flex-col",
        member ? "flex" : "hidden md:flex",
      )}
    >
      {member && (
        <div className="flex h-14 shrink-0 items-center border-b px-2 md:hidden">
          <Button
            variant="ghost"
            className="h-11 gap-2"
            onClick={onBack}
            aria-label="Back to members"
          >
            <ArrowLeftIcon />
            Members
          </Button>
        </div>
      )}
      {!member ? (
        <PanelMessage
          icon={<MessageCircleIcon />}
          title="Select a member"
          description="Choose someone from the list to start a private conversation."
        />
      ) : current?.hasError ? (
        <PanelMessage
          icon={<MessageSquareWarningIcon />}
          title="Chat is unavailable"
          description="We couldn't open this conversation. Refresh the page to try again."
        />
      ) : !streamChat || !current ? (
        <div
          aria-busy="true"
          className="flex min-h-0 flex-1 items-center justify-center gap-2 text-sm text-muted-foreground"
        >
          <Spinner />
          Opening conversation…
        </div>
      ) : (
        <div className="flex min-h-0 flex-1">
          <Chat
            client={streamChat}
            theme={isDarkTheme ? "str-chat__theme-dark" : "messaging light"}
          >
            <ChatView
              layouts={layouts}
              views={{ channels: <ChannelsView channel={current.channel} /> }}
            />
          </Chat>
        </div>
      )}
    </section>
  );
}

type PanelMessageProps = {
  icon: React.ReactNode;
  title: string;
  description: string;
};

function PanelMessage({ icon, title, description }: PanelMessageProps) {
  return (
    <div className="flex min-h-0 flex-1 items-center justify-center p-6">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">{icon}</EmptyMedia>
          <EmptyTitle>{title}</EmptyTitle>
          <EmptyDescription>{description}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}

type ChannelsViewProps = {
  channel: StreamChannel;
};

function ChannelsView({ channel }: ChannelsViewProps) {
  const { openChannel } = useWorkspaceNavigation();
  const openWatchedChannel = useEffectEvent((watchedChannel: StreamChannel) =>
    openChannel(watchedChannel),
  );

  useEffect(() => {
    openWatchedChannel(channel);
  }, [channel]);

  return (
    <>
      <ChannelSlot slot="channel">
        <ChannelHeader />
        <MessageList />
        <MessageComposer />
      </ChannelSlot>
      <div className="absolute inset-0 z-10 flex min-w-0 bg-background empty:hidden md:static md:z-auto md:w-96 md:shrink-0 md:border-l">
        <ThreadSlot slot="thread">
          <ThreadHeader />
          <MessageList />
          <MessageComposer />
        </ThreadSlot>
      </div>
    </>
  );
}
