import {
  ArrowLeftIcon,
  InfoIcon,
  PaperclipIcon,
  UsersIcon,
} from "lucide-react";
import { cn } from "@lib/utils";

const messages = [
  {
    sender: "Alan Turing",
    initials: "AT",
    senderClassName: "text-chart-2",
    avatarClassName: "bg-chart-2/15 text-chart-2",
    text: "The onboarding mockups are ready for review.",
    isMine: false,
  },
  {
    sender: "Grace Hopper",
    initials: "GH",
    senderClassName: "text-chart-4",
    avatarClassName: "bg-chart-4/15 text-chart-4",
    text: "Looks great. Can we keep the welcome screen short?",
    isMine: false,
    reaction: "👍 2",
  },
  {
    sender: "You",
    initials: "AL",
    senderClassName: "",
    avatarClassName: "",
    text: "Agreed. I'll share the final version in a thread.",
    isMine: true,
    replies: "2 replies",
  },
];

export function HomeChatPreview() {
  return (
    <figure
      role="img"
      aria-label="Preview of a Worklane group chat named Design Crew with messages from Alan, Grace and you"
      className="mx-auto w-full max-w-md overflow-hidden rounded-3xl border bg-card shadow-2xl shadow-primary/10"
    >
      <div aria-hidden="true">
        <div className="flex items-center gap-3 border-b px-3 py-3">
          <ArrowLeftIcon className="size-5 text-muted-foreground" />
          <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <UsersIcon className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">Design Crew</p>
            <p className="text-xs text-muted-foreground">3 members</p>
          </div>
          <InfoIcon className="size-5 text-muted-foreground" />
        </div>

        <ul className="flex flex-col gap-3 bg-background px-3 py-4">
          {messages.map((message) => (
            <li
              key={message.text}
              className={cn(
                "flex items-end gap-2",
                message.isMine && "flex-row-reverse",
              )}
            >
              {!message.isMine && (
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                    message.avatarClassName,
                  )}
                >
                  {message.initials}
                </span>
              )}
              <div
                className={cn(
                  "flex max-w-72 flex-col gap-1",
                  message.isMine && "items-end",
                )}
              >
                <div
                  className={cn(
                    "rounded-2xl border px-3 py-2 text-sm",
                    message.isMine
                      ? "rounded-br-md border-primary/25 bg-primary/15"
                      : "rounded-bl-md bg-card",
                  )}
                >
                  {!message.isMine && (
                    <p
                      className={cn(
                        "mb-0.5 text-xs font-semibold",
                        message.senderClassName,
                      )}
                    >
                      {message.sender}
                    </p>
                  )}
                  <p>{message.text}</p>
                </div>
                {message.reaction && (
                  <span className="rounded-full border bg-card px-2 py-0.5 text-xs">
                    {message.reaction}
                  </span>
                )}
                {message.replies && (
                  <span className="text-xs font-medium text-primary">
                    {message.replies}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2 border-t px-3 py-3">
          <PaperclipIcon className="size-5 text-muted-foreground" />
          <span className="flex-1 rounded-full bg-muted px-4 py-2 text-sm text-muted-foreground">
            Message Design Crew
          </span>
        </div>
      </div>
    </figure>
  );
}
