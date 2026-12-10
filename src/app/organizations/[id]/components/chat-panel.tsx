"use client";

import {
  ArrowLeftIcon,
  InfoIcon,
  MessageCircleIcon,
  MessageSquareWarningIcon,
  RefreshCwIcon,
  UsersIcon,
} from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useState,
  useSyncExternalStore,
} from "react";
import type {
  ChannelState,
  Channel as StreamChannel,
  StreamChat,
  UserResponse,
} from "stream-chat";
import {
  ChannelAvatar,
  type ChannelAvatarProps,
  ChannelHeader,
  ChannelHeaderSubtitle,
  Chat,
  defaultMessageBubbleContentSet,
  MessageBubbleContent,
  type MessageBubbleContentSetItem,
  MessageComposer,
  MessageList,
  ThreadHeader,
  useChannel,
  useDisplayedTypingUsers,
  useMessageContext,
  useStateStore,
  useWorkspaceNavigation,
  WithComponents,
} from "stream-chat-react";
import {
  ChannelSlot,
  ChatView,
  ThreadSlot,
  type LayoutDescriptor,
} from "stream-chat-react/slot-layout";
import type { IApiResponse } from "@auxiliary/api-response";
import { GroupInfoDialog } from "@app/organizations/[id]/components/group-info-dialog";
import {
  ImageZoomDialog,
  ProfileImageViewer,
  type ZoomedImage,
} from "@components/profile-image-viewer";
import { Avatar, AvatarFallback } from "@components/ui/avatar";
import { Button } from "@components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@components/ui/empty";
import { Spinner } from "@components/ui/spinner";
import type { GroupSummary } from "@dtos/group-dtos";
import type { OrganizationMemeber } from "@dtos/organization-dtos";
import type { StreamChannelDto } from "@dtos/stream-dtos";
import { useAuthUser } from "@hooks/use-auth-user";
import { api } from "@lib/axios-wrapper";
import { cn } from "@lib/utils";
import { useChat } from "@providers/chat-provider";
import { useTheme } from "@providers/theme-provider";

export type Conversation =
  | { kind: "direct"; member: OrganizationMemeber }
  | { kind: "group"; group: GroupSummary };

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

function getConversationKey(conversation: Conversation) {
  return conversation.kind === "direct"
    ? `direct:${conversation.member.id}`
    : `group:${conversation.group.id}`;
}

async function resolveChannelId(
  organizationId: string,
  conversation: Conversation,
) {
  if (conversation.kind === "group") return conversation.group.channelId;

  const { data } = await api.post<IApiResponse<StreamChannelDto>>(
    "/stream/channels",
    { organizationId, destMemberId: conversation.member.id },
  );
  return data.id;
}

type ConversationHeaderActions = {
  onBack: () => void;
  onOpenGroupInfo: (() => void) | null;
};

const ConversationHeaderContext = createContext<ConversationHeaderActions>({
  onBack: () => {},
  onOpenGroupInfo: null,
});

function ConversationBackButton() {
  const { onBack } = useContext(ConversationHeaderContext);

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={onBack}
      aria-label="Back to chats"
      className="size-11 md:hidden"
    >
      <ArrowLeftIcon className="size-5" />
    </Button>
  );
}

function GroupInfoButton() {
  const { onOpenGroupInfo } = useContext(ConversationHeaderContext);
  if (!onOpenGroupInfo) return null;

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={onOpenGroupInfo}
      aria-label="Group info"
      className="size-11"
    >
      <InfoIcon className="size-5" />
    </Button>
  );
}

type ChannelStateValue = ReturnType<ChannelState["getLatestValue"]>;

const groupPresenceSelector = ({
  memberCount,
  members,
  watchers,
}: ChannelStateValue) => ({ memberCount, members, watchers });

function ConversationHeaderSubtitle() {
  const { onOpenGroupInfo } = useContext(ConversationHeaderContext);
  const channel = useChannel();
  const { memberCount, members, watchers } = useStateStore(
    channel.state,
    groupPresenceSelector,
  );
  const isTyping = useDisplayedTypingUsers(channel).length > 0;

  if (!onOpenGroupInfo || isTyping) return <ChannelHeaderSubtitle />;

  const onlineCount = Object.values(members).filter(
    ({ user }) =>
      !!user?.online || (!!user?.id && Object.hasOwn(watchers, user.id)),
  ).length;

  return (
    <div className="str-chat__channel-header__data__subtitle">
      {memberCount === 1 ? "1 member" : `${memberCount} members`} ·{" "}
      {onlineCount} online
    </div>
  );
}

function ChannelHeaderAvatar(props: ChannelAvatarProps) {
  const { onOpenGroupInfo } = useContext(ConversationHeaderContext);

  if (onOpenGroupInfo && !props.imageUrl) {
    return (
      <Avatar className="size-10">
        <AvatarFallback>
          <UsersIcon className="size-5" />
        </AvatarFallback>
      </Avatar>
    );
  }

  return (
    <ProfileImageViewer src={props.imageUrl} name={props.userName ?? ""}>
      <ChannelAvatar {...props} />
    </ProfileImageViewer>
  );
}

type ConversationChannelState =
  | { key: string; channel: StreamChannel; hasError: false }
  | { key: string; channel: null; hasError: true };

type ChatPanelProps = {
  organizationId: string;
  conversation: Conversation | null;
  isAdmin: boolean;
  onBack: () => void;
  onGroupUpdated: (group: GroupSummary) => void;
};

export function ChatPanel({
  organizationId,
  conversation,
  isAdmin,
  onBack,
  onGroupUpdated,
}: ChatPanelProps) {
  const { streamChat, organizationMembers } = useChat();
  const { authUser } = useAuthUser();
  const [groupInfoId, setGroupInfoId] = useState<string | null>(null);
  const group = conversation?.kind === "group" ? conversation.group : null;
  const headerActions: ConversationHeaderActions = {
    onBack,
    onOpenGroupInfo: group ? () => setGroupInfoId(group.id) : null,
  };
  const isDarkTheme = useIsDarkTheme();
  const [channelState, setChannelState] =
    useState<ConversationChannelState | null>(null);
  const [attempt, setAttempt] = useState(0);
  const conversationKey =
    conversation && `${getConversationKey(conversation)}:${attempt}`;
  const openConversation = useEffectEvent(
    async (client: StreamChat, key: string) => {
      if (!conversation) return;
      const channelId = await resolveChannelId(organizationId, conversation);
      const channel = await client
        .channel("messaging", channelId)
        .watch({ presence: true });
      return { key, channel };
    },
  );

  useEffect(() => {
    if (!streamChat || !conversationKey) return;
    let cancelled = false;

    openConversation(streamChat, conversationKey)
      .then((result) => {
        if (!cancelled && result) {
          setChannelState({ ...result, hasError: false });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setChannelState({
            key: conversationKey,
            channel: null,
            hasError: true,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [streamChat, conversationKey]);

  const current =
    channelState && channelState.key === conversationKey ? channelState : null;

  return (
    <section
      aria-label="Conversation"
      className={cn(
        "min-h-0 min-w-0 flex-1 flex-col",
        conversation ? "flex" : "hidden md:flex",
      )}
    >
      {!conversation ? (
        <PanelMessage
          icon={<MessageCircleIcon />}
          title="Select a chat"
          description="Choose a group or a member from the list to start messaging."
        />
      ) : current?.hasError ? (
        <PanelMessage
          icon={<MessageSquareWarningIcon />}
          title="Chat is unavailable"
          description="We couldn't open this conversation. Check your connection and try again."
          onBack={onBack}
          action={
            <Button
              variant="outline"
              className="h-11 gap-2 sm:h-9"
              onClick={() => setAttempt((current) => current + 1)}
            >
              <RefreshCwIcon />
              Try again
            </Button>
          }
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
        <div className="flex min-h-0 flex-1 pb-[env(safe-area-inset-bottom)]">
          <ConversationHeaderContext.Provider value={headerActions}>
            <Chat
              client={streamChat}
              theme={isDarkTheme ? "str-chat__theme-dark" : "messaging light"}
            >
              <ChatView
                layouts={layouts}
                views={{ channels: <ChannelsView channel={current.channel} /> }}
              />
            </Chat>
          </ConversationHeaderContext.Provider>
        </div>
      )}
      {group && (
        <GroupInfoDialog
          group={group}
          isAdmin={isAdmin}
          currentUserId={authUser?.id}
          members={organizationMembers}
          open={groupInfoId === group.id}
          onOpenChange={(open) => setGroupInfoId(open ? group.id : null)}
          onUpdated={onGroupUpdated}
        />
      )}
    </section>
  );
}

type PanelMessageProps = {
  icon: React.ReactNode;
  title: string;
  description: string;
  onBack?: () => void;
  action?: React.ReactNode;
};

function PanelMessage({
  icon,
  title,
  description,
  onBack,
  action,
}: PanelMessageProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {onBack && (
        <div className="flex h-14 shrink-0 items-center px-2 md:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            aria-label="Back to chats"
            className="size-11"
          >
            <ArrowLeftIcon className="size-5" />
          </Button>
        </div>
      )}
      <div className="flex flex-1 items-center justify-center p-6">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">{icon}</EmptyMedia>
            <EmptyTitle>{title}</EmptyTitle>
            <EmptyDescription>{description}</EmptyDescription>
          </EmptyHeader>
          {action && <EmptyContent>{action}</EmptyContent>}
        </Empty>
      </div>
    </div>
  );
}

const senderColorClassNames = [
  "text-chart-1",
  "text-chart-2",
  "text-chart-3",
  "text-chart-4",
  "text-chart-5",
];

function getSenderColorClassName(userId: string) {
  let hash = 0;
  for (const char of userId) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return senderColorClassNames[Math.abs(hash) % senderColorClassNames.length];
}

function MessageSenderName() {
  const { groupStyles, isMyMessage, message } = useMessageContext();
  const groupStyle = groupStyles?.[0];
  const isFirstInRun =
    !groupStyle || groupStyle === "top" || groupStyle === "single";
  if (isMyMessage() || !message.user || !isFirstInRun) return null;

  return (
    <p
      className={cn(
        "truncate px-3 pt-1.5 text-xs font-semibold",
        getSenderColorClassName(message.user.id),
      )}
    >
      {message.user.name || message.user.id}
    </p>
  );
}

const groupBubbleContentSet: MessageBubbleContentSetItem[] = [
  {
    type: "senderName",
    Component: MessageSenderName,
    isVisible: ({ message }) => !!message.user,
  },
  ...defaultMessageBubbleContentSet,
];

function GroupMessageBubbleContent() {
  return (
    <MessageBubbleContent messageBubbleContentSet={groupBubbleContentSet} />
  );
}

const groupMessageOverrides = {
  MessageBubbleContent: GroupMessageBubbleContent,
};

type ChannelsViewProps = {
  channel: StreamChannel;
};

function ChannelsView({ channel }: ChannelsViewProps) {
  const { onOpenGroupInfo } = useContext(ConversationHeaderContext);
  const [zoomedImage, setZoomedImage] = useState<ZoomedImage | null>(null);
  const { openChannel } = useWorkspaceNavigation();
  const openWatchedChannel = useEffectEvent((watchedChannel: StreamChannel) =>
    openChannel(watchedChannel),
  );

  useEffect(() => {
    openWatchedChannel(channel);
  }, [channel]);

  function handleUserClick(
    event: React.BaseSyntheticEvent,
    user: Pick<UserResponse, "id" | "image" | "name">,
  ) {
    if (typeof user.image !== "string" || !user.image) return;
    setZoomedImage({
      src: user.image,
      name: user.name || user.id,
      origin: event.currentTarget as HTMLElement,
    });
  }

  const content = (
    <>
      <ChannelSlot slot="channel">
        <ChannelHeader
          Avatar={ChannelHeaderAvatar}
          Subtitle={ConversationHeaderSubtitle}
          StartContent={ConversationBackButton}
          EndContent={GroupInfoButton}
        />
        <MessageList onUserClick={handleUserClick} />
        <MessageComposer />
      </ChannelSlot>
      <div className="absolute inset-0 z-10 flex min-w-0 bg-background empty:hidden md:static md:z-auto md:w-96 md:shrink-0 md:border-l">
        <ThreadSlot slot="thread">
          <ThreadHeader />
          <MessageList onUserClick={handleUserClick} />
          <MessageComposer />
        </ThreadSlot>
      </div>
      <ImageZoomDialog
        image={zoomedImage}
        onClose={() => setZoomedImage(null)}
      />
    </>
  );

  return onOpenGroupInfo ? (
    <WithComponents overrides={groupMessageOverrides}>{content}</WithComponents>
  ) : (
    content
  );
}
