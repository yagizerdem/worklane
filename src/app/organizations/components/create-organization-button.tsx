"use client";

import { PlusIcon } from "lucide-react";
import { Button } from "@components/ui/button";
import { cn } from "@lib/utils";

type CreateOrganizationButtonProps = {
  variant?: "inline" | "floating";
  className?: string;
};

export function CreateOrganizationButton({
  variant = "inline",
  className,
}: CreateOrganizationButtonProps) {
  if (variant === "floating") {
    return (
      <Button
        className={cn(
          "fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 h-14 gap-2 rounded-full px-5 text-base shadow-lg shadow-primary/20 sm:hidden",
          className,
        )}
      >
        <PlusIcon className="size-5" />
        New organization
      </Button>
    );
  }

  return (
    <Button className={cn("h-11 gap-2 px-4 sm:h-9", className)}>
      <PlusIcon />
      New organization
    </Button>
  );
}
