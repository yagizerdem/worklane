"use client";

import { SearchIcon, UsersIcon } from "lucide-react";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@components/ui/avatar";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@components/ui/input-group";
import { ScrollArea } from "@components/ui/scroll-area";
import type { OrganizationMemeber } from "@dtos/organization-dtos";
import { useAuthUser } from "@hooks/use-auth-user";
import { useChat } from "@providers/chat-provider";

export function LeftBar() {
  const { organizationMembers } = useChat();
  const { authUser } = useAuthUser();
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const members = organizationMembers
    .filter((member) =>
      [member.firstName, member.lastName, member.displayName].some((value) =>
        value.toLowerCase().includes(query),
      ),
    )
    .sort((a, b) =>
      `${a.firstName} ${a.lastName}`.localeCompare(
        `${b.firstName} ${b.lastName}`,
      ),
    );

  return (
    <aside
      aria-label="Members"
      className="flex min-h-0 w-full flex-col border-r bg-card md:w-80 lg:w-96"
    >
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 px-4">
        <h2 className="text-lg font-semibold tracking-tight">Members</h2>
        <span className="text-sm text-muted-foreground">
          {organizationMembers.length}
        </span>
      </div>
      <div className="shrink-0 px-3 pb-2">
        <InputGroup className="h-11 rounded-full bg-muted sm:h-9">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            placeholder="Search members"
            aria-label="Search members"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </InputGroup>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        {members.length === 0 ? (
          <Empty className="px-6 py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <UsersIcon />
              </EmptyMedia>
              <EmptyTitle>
                {query ? "No matching members" : "No members yet"}
              </EmptyTitle>
              <EmptyDescription>
                {query
                  ? "Try a different name or display name."
                  : "Members of this organization will appear here."}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="pb-[env(safe-area-inset-bottom)]">
            {members.map((member) => (
              <MemberRow
                key={member.id}
                member={member}
                isCurrentUser={member.id === authUser?.id}
              />
            ))}
          </ul>
        )}
      </ScrollArea>
    </aside>
  );
}

type MemberRowProps = {
  member: OrganizationMemeber;
  isCurrentUser: boolean;
};

function MemberRow({ member, isCurrentUser }: MemberRowProps) {
  const fullName = `${member.firstName} ${member.lastName}`;
  const initials = `${member.firstName[0] ?? ""}${member.lastName[0] ?? ""}`;
  const profileImageUrl = member.profileImage.mimeType
    ? `/api/users/${member.id}/profile-image`
    : undefined;

  return (
    <li className="flex min-h-16 items-center gap-3 px-4 transition-colors hover:bg-muted/60">
      <Avatar className="size-12 shrink-0">
        {profileImageUrl && <AvatarImage src={profileImageUrl} alt="" />}
        <AvatarFallback className="uppercase">{initials}</AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col justify-center self-stretch border-b py-3">
        <p className="truncate font-medium">
          {fullName}
          {isCurrentUser && (
            <span className="font-normal text-muted-foreground"> (You)</span>
          )}
        </p>
        <p className="truncate text-sm text-muted-foreground">
          @{member.displayName}
        </p>
      </div>
    </li>
  );
}
