"use client";

import { ArrowDownIcon } from "lucide-react";
import ReactPullToRefresh from "react-simple-pull-to-refresh";
import { Spinner } from "@components/ui/spinner";
import { cn } from "@lib/utils";

type PullToRefreshProps = {
  onRefresh: () => Promise<unknown>;
  children: React.ReactElement;
  className?: string;
  isPullable?: boolean;
};

export function PullToRefresh({
  onRefresh,
  children,
  className,
  isPullable = true,
}: PullToRefreshProps) {
  return (
    <ReactPullToRefresh
      onRefresh={onRefresh}
      isPullable={isPullable}
      className={cn("pull-to-refresh", className)}
      pullDownThreshold={72}
      maxPullDownDistance={96}
      resistance={2}
      pullingContent={
        <div className="flex h-16 items-center justify-center gap-2 text-sm text-muted-foreground">
          <ArrowDownIcon className="size-4" aria-hidden="true" />
          Pull to refresh
        </div>
      }
      refreshingContent={
        <div
          role="status"
          className="flex h-16 items-center justify-center gap-2 text-sm text-muted-foreground"
        >
          <Spinner />
          Refreshing…
        </div>
      }
    >
      {children}
    </ReactPullToRefresh>
  );
}
