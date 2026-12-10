"use client";

import { UserMinusIcon } from "lucide-react";
import { ProfileImageViewer } from "@components/profile-image-viewer";
import { Avatar, AvatarFallback, AvatarImage } from "@components/ui/avatar";
import { badgeVariants } from "@components/ui/badge";
import { Button } from "@components/ui/button";
import type { OrganizationMemeber } from "@dtos/organization-dtos";
import { getProfileImageUrl } from "@lib/profile-image";

export function sortMembersAdminFirst(
  members: OrganizationMemeber[],
  adminUserId: string,
) {
  return [...members].sort((a, b) => {
    if (a.id === adminUserId) return -1;
    if (b.id === adminUserId) return 1;
    return `${a.firstName} ${a.lastName}`.localeCompare(
      `${b.firstName} ${b.lastName}`,
    );
  });
}

type OrganizationMemberItemProps = {
  member: OrganizationMemeber;
  isAdmin?: boolean;
  isCurrentUser?: boolean;
  onRemove?: () => void;
  action?: React.ReactNode;
};

export function OrganizationMemberItem({
  member,
  isAdmin = false,
  isCurrentUser = false,
  onRemove,
  action,
}: OrganizationMemberItemProps) {
  const fullName = `${member.firstName} ${member.lastName}`;
  const profileImageUrl = getProfileImageUrl(member);

  return (
    <li className="flex min-h-12 items-center gap-3 px-2 py-1.5">
      <ProfileImageViewer src={profileImageUrl} name={fullName}>
        <Avatar className="size-9">
          {profileImageUrl && <AvatarImage src={profileImageUrl} alt="" />}
          <AvatarFallback className="text-xs uppercase">
            {`${member.firstName[0] ?? ""}${member.lastName[0] ?? ""}`}
          </AvatarFallback>
        </Avatar>
      </ProfileImageViewer>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium">
          {fullName}
          {isCurrentUser && (
            <span className="font-normal text-muted-foreground"> (You)</span>
          )}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          @{member.displayName}
        </span>
      </span>
      {isAdmin && (
        <span className={badgeVariants({ variant: "secondary" })}>Admin</span>
      )}
      {onRemove && (
        <Button
          variant="ghost"
          size="icon"
          className="size-11 shrink-0 text-destructive hover:text-destructive sm:size-8"
          onClick={onRemove}
          aria-label={`Remove ${fullName}`}
        >
          <UserMinusIcon />
        </Button>
      )}
      {action}
    </li>
  );
}
