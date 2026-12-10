"use client";

import { SearchIcon, UsersIcon } from "lucide-react";
import { useState } from "react";
import { CreateGroupDialog } from "@app/organizations/[id]/components/create-group-dialog";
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
import { ProfileImageViewer } from "@components/profile-image-viewer";
import { ScrollArea } from "@components/ui/scroll-area";
import type { GroupSummary } from "@dtos/group-dtos";
import type { OrganizationMemeber } from "@dtos/organization-dtos";
import { useAuthUser } from "@hooks/use-auth-user";
import { getProfileImageUrl } from "@lib/profile-image";
import { cn } from "@lib/utils";
import { useChat } from "@providers/chat-provider";

type Selection = { kind: "direct" | "group"; id: string };

type LeftBarProps = {
  organizationId: string;
  groups: GroupSummary[];
  isAdmin: boolean;
  selection: Selection | null;
  onSelect: (selection: Selection) => void;
  onGroupCreated: (group: GroupSummary) => void;
};

export function LeftBar({
  organizationId,
  groups,
  isAdmin,
  selection,
  onSelect,
  onGroupCreated,
}: LeftBarProps) {
  const { organizationMembers } = useChat();
  const { authUser } = useAuthUser();
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const matchingGroups = groups.filter((group) =>
    group.name.toLowerCase().includes(query),
  );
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
  const invitableMembers = organizationMembers.filter(
    (member) => member.id !== authUser?.id,
  );
  const isEmpty = matchingGroups.length === 0 && members.length === 0;

  return (
    <aside
      aria-label="Chats"
      className={cn(
        "min-h-0 w-full flex-col border-r bg-card md:flex md:w-80 lg:w-96",
        selection ? "hidden" : "flex",
      )}
    >
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 px-4">
        <h2 className="text-lg font-semibold tracking-tight">Chats</h2>
        {isAdmin && (
          <CreateGroupDialog
            organizationId={organizationId}
            members={invitableMembers}
            onCreated={onGroupCreated}
          />
        )}
      </div>
      <div className="shrink-0 px-3 pb-2">
        <InputGroup className="h-11 rounded-full bg-muted sm:h-9">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            placeholder="Search groups and members"
            aria-label="Search groups and members"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </InputGroup>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        {isEmpty ? (
          <Empty className="px-6 py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <UsersIcon />
              </EmptyMedia>
              <EmptyTitle>{query ? "No matches" : "No members yet"}</EmptyTitle>
              <EmptyDescription>
                {query
                  ? "Try a different name."
                  : "Members of this organization will appear here."}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="pb-[env(safe-area-inset-bottom)]">
            {matchingGroups.length > 0 && (
              <section aria-labelledby="groups-heading">
                <SectionHeading id="groups-heading">Groups</SectionHeading>
                <ul>
                  {matchingGroups.map((group) => (
                    <GroupRow
                      key={group.id}
                      group={group}
                      isSelected={
                        selection?.kind === "group" && selection.id === group.id
                      }
                      onSelect={() => onSelect({ kind: "group", id: group.id })}
                    />
                  ))}
                </ul>
              </section>
            )}
            {members.length > 0 && (
              <section aria-labelledby="members-heading">
                <SectionHeading id="members-heading">
                  Members · {organizationMembers.length}
                </SectionHeading>
                <ul>
                  {members.map((member) => (
                    <MemberRow
                      key={member.id}
                      member={member}
                      isCurrentUser={member.id === authUser?.id}
                      isSelected={
                        selection?.kind === "direct" &&
                        selection.id === member.id
                      }
                      onSelect={() =>
                        onSelect({ kind: "direct", id: member.id })
                      }
                    />
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </ScrollArea>
    </aside>
  );
}

type SectionHeadingProps = {
  id: string;
  children: React.ReactNode;
};

function SectionHeading({ id, children }: SectionHeadingProps) {
  return (
    <h3
      id={id}
      className="px-4 pt-3 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase"
    >
      {children}
    </h3>
  );
}

type GroupRowProps = {
  group: GroupSummary;
  isSelected: boolean;
  onSelect: () => void;
};

function GroupRow({ group, isSelected, onSelect }: GroupRowProps) {
  return (
    <li
      className={cn(
        "flex min-h-16 items-center gap-3 pl-4 transition-colors",
        isSelected ? "bg-muted" : "hover:bg-muted/60",
      )}
    >
      <ProfileImageViewer src={group.imageUrl ?? undefined} name={group.name}>
        <Avatar className="size-12">
          {group.imageUrl && <AvatarImage src={group.imageUrl} alt="" />}
          <AvatarFallback>
            <UsersIcon className="size-5" />
          </AvatarFallback>
        </Avatar>
      </ProfileImageViewer>
      <button
        type="button"
        onClick={onSelect}
        aria-current={isSelected ? "true" : undefined}
        aria-label={`Open ${group.name}`}
        className="flex min-w-0 flex-1 flex-col justify-center self-stretch border-b py-3 pr-4 text-left outline-none focus-visible:bg-muted/60"
      >
        <span className="truncate font-medium">{group.name}</span>
        <span className="truncate text-sm text-muted-foreground">
          {group.memberCount === 1
            ? "1 member"
            : `${group.memberCount} members`}
        </span>
      </button>
    </li>
  );
}

type MemberRowProps = {
  member: OrganizationMemeber;
  isCurrentUser: boolean;
  isSelected: boolean;
  onSelect: () => void;
};

function MemberRow({
  member,
  isCurrentUser,
  isSelected,
  onSelect,
}: MemberRowProps) {
  const fullName = `${member.firstName} ${member.lastName}`;
  const initials = `${member.firstName[0] ?? ""}${member.lastName[0] ?? ""}`;
  const profileImageUrl = getProfileImageUrl(member);

  return (
    <li
      className={cn(
        "flex min-h-16 items-center gap-3 pl-4 transition-colors",
        isSelected ? "bg-muted" : !isCurrentUser && "hover:bg-muted/60",
      )}
    >
      <ProfileImageViewer src={profileImageUrl} name={fullName}>
        <Avatar className="size-12">
          {profileImageUrl && <AvatarImage src={profileImageUrl} alt="" />}
          <AvatarFallback className="uppercase">{initials}</AvatarFallback>
        </Avatar>
      </ProfileImageViewer>
      <button
        type="button"
        onClick={onSelect}
        disabled={isCurrentUser}
        aria-current={isSelected ? "true" : undefined}
        aria-label={isCurrentUser ? undefined : `Message ${fullName}`}
        className="flex min-w-0 flex-1 flex-col justify-center self-stretch border-b py-3 pr-4 text-left outline-none focus-visible:bg-muted/60 disabled:cursor-default"
      >
        <span className="truncate font-medium">
          {fullName}
          {isCurrentUser && (
            <span className="font-normal text-muted-foreground"> (You)</span>
          )}
        </span>
        <span className="truncate text-sm text-muted-foreground">
          @{member.displayName}
        </span>
      </button>
    </li>
  );
}
